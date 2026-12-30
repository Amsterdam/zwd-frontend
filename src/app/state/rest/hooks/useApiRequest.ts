import { useCallback, useEffect, useContext } from "react"

import { ApiContext } from "../provider/ApiProvider"
import { ApiGroup } from "../index"
import { queryClient } from "app/api/queryClient"
import { queryKeys } from "app/api/queryKeys"
import useRequestWrapper, { RequestError } from "./useRequestWrapper"

type GetOptions = {
  method: "get"
}

type MutateOptions = {
  method: "post" | "put" | "patch" | "delete"
  skipCacheClear?: boolean
  useResponseAsCache?: boolean
}

type Options = GetOptions | MutateOptions

const isGetOptions = (options: Options): options is GetOptions =>
  options.method === "get"

const isMutateOptions = (options: Options): options is MutateOptions =>
  ["post", "put", "patch", "delete"].includes(options.method)

type Config = {
  url: string
  groupName: ApiGroup
  isProtected?: boolean
  isMocked?: boolean
  isMockExtended?: boolean
  keepUsingInvalidCache?: boolean
  lazy?: boolean
  handleError?: (error: RequestError) => void
}

const useApiRequest = <Schema, Payload = Partial<Schema>>({
  url,
  groupName,
  isProtected,
  handleError,
  lazy,
  keepUsingInvalidCache
}: Config) => {
  const apiContext = useContext(ApiContext)
  const {
    getCacheItem,
    setCacheItem,
    updateCacheItem,
    addErrorToCacheItem,
    pushRequestInQueue,
    isRequestPendingInQueue
  } = apiContext[groupName]

  // Define which groups should be invalidated together on mutations
  const CACHE_INVALIDATION_GRAPH: Partial<Record<ApiGroup, ApiGroup[]>> = {
    cases: ["cases", "tasks"],
    tasks: ["tasks"]
  }

  const request = useRequestWrapper(isProtected)

  /**
   * Executes an API request
   */
  const execRequest = useCallback(
    async (options: Options, payload?: Payload) => {
      try {
        if (isMutateOptions(options) && !options.skipCacheClear) {
          const groupsToClear = CACHE_INVALIDATION_GRAPH[groupName] ?? [
            groupName
          ]
          groupsToClear.forEach((group) => apiContext[group].clearCache())
        }

        const response: unknown = await request<Schema>(
          options.method,
          url,
          payload
        ) //TODO any used to be unknown

        // Until the cases use TanStack Query too: a change of a case also
        // changes its HOA (its cases, and its contacts for a new case).
        if (isMutateOptions(options)) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.hoas.all })
        }

        if (
          isGetOptions(options) ||
          (isMutateOptions(options) && options.useResponseAsCache)
        ) {
          if (response && typeof response === "object" && "data" in response) {
            setCacheItem(url, response?.data)
          }
        }

        return response
      } catch (error) {
        addErrorToCacheItem(url, error)
        if (handleError) {
          handleError(error as RequestError)
        } else {
          throw error
        }
      }
    },
    [
      request,
      url,
      groupName,
      apiContext,
      setCacheItem,
      handleError,
      addErrorToCacheItem
    ]
  )

  /**
   * Queues an API request
   */
  const queueRequest = useCallback(
    async (options: Options, payload?: Payload) =>
      new Promise((resolve, reject) =>
        pushRequestInQueue(url, options.method, () =>
          execRequest(options, payload).then(resolve).catch(reject)
        )
      ),
    [execRequest, url, pushRequestInQueue]
  )

  /**
   * Define HTTP methods
   */
  const execGet = useCallback(
    (options?: Omit<GetOptions, "method">) =>
      queueRequest({ method: "get", ...options }),
    [queueRequest]
  )

  const execPost = useCallback(
    (payload?: Payload, options?: Omit<MutateOptions, "method">) =>
      queueRequest({ method: "post", ...options }, payload),
    [queueRequest]
  )

  const execPut = useCallback(
    (payload?: Payload, options?: Omit<MutateOptions, "method">) =>
      queueRequest({ method: "put", ...options }, payload),
    [queueRequest]
  )

  const execPatch = useCallback(
    (payload?: Payload, options?: Omit<MutateOptions, "method">) =>
      queueRequest({ method: "patch", ...options }, payload),
    [queueRequest]
  )

  const execDelete = useCallback(
    (options?: Omit<MutateOptions, "method">) =>
      queueRequest({ method: "delete", ...options }),
    [queueRequest]
  )

  const updateCache = useCallback(
    (updater: (item: unknown) => void) => updateCacheItem(url, updater),
    [updateCacheItem, url]
  )

  // reFetch whenever our cache is invalidated
  const cacheItem = getCacheItem(url)

  const data =
    cacheItem && (cacheItem.valid || keepUsingInvalidCache)
      ? (cacheItem.value as Schema)
      : undefined

  const errors = cacheItem?.errors ?? []

  useEffect(() => {
    if ((!cacheItem || !cacheItem.valid) && !lazy) {
      void execGet()
    }
  }, [execGet, cacheItem, lazy])

  return [
    data,
    {
      isBusy: isRequestPendingInQueue(url, "get"),
      hasErrors: errors.length > 0,
      execGet,
      execPost,
      execPut,
      execPatch,
      execDelete,
      updateCache
    },
    errors
  ] as const
}

export default useApiRequest
