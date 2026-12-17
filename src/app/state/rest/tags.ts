import type { Options } from "."
import { makeApiUrl, useErrorHandler } from "./hooks/utils"
import useApiRequest from "./hooks/useApiRequest"

export type Tag = components["schemas"]["Tag"]

/** All tags a HOA can have, by name (the order of the API). */
export const useTags = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<Tag[]>({
    ...options,
    url: `${makeApiUrl("tags")}`,
    groupName: "tags",
    handleError,
    isProtected: true
  })
}
