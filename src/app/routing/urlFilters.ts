import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

/** The filters of an overview, with its page and sorting. */
export type OverviewFilters = {
  pagination: { page: number; pageSize: number }
  sorting: { dataIndex: string; order: TABLE.SortOrder }
}

type KeysOfType<F, T> = {
  [K in keyof F]: F[K] extends T ? K : never
}[keyof F]

type Config<F extends OverviewFilters> = {
  defaults: F
  /** For sessionStorage: the last filters of this tab. */
  storageKey: string
  pageSizes: number[]
  /** Filters that are a text, with their name in the URL. */
  textParams?: Partial<Record<KeysOfType<F, string>, string>>
  /** Filters that are a date (YYYY-MM-DD), with their name in the URL. */
  dateParams?: Partial<Record<KeysOfType<F, string>, string>>
  /** Filters that are a list: a repeated parameter (?status=a&status=b). */
  listParams?: Partial<Record<KeysOfType<F, string[]>, string>>
  /** Filters with fixed values, with a Dutch word for each value. */
  choiceParams?: Partial<
    Record<
      KeysOfType<F, string>,
      { param: string; values: Record<string, string> }
    >
  >
  /** The fields the API can sort on, with a Dutch word for each. */
  sortValues: Record<string, string>
}

const PAGE_PARAM = "pagina"
const PAGE_SIZE_PARAM = "perPagina"
const SORT_PARAM = "sorteer"
const DATE = /^\d{4}-\d{2}-\d{2}$/

const keyOfValue = (values: Record<string, string>, value: string | null) =>
  Object.keys(values).find((key) => values[key] === value)

const entriesOf = <K extends PropertyKey, V>(record: Partial<Record<K, V>>) =>
  Object.entries(record) as [K, V][]

/**
 * The filters, sorting and page of an overview in the URL, with Dutch names
 * and values, like the paths (after zaken-frontend). A filter at its default
 * is left out of the URL; what is missing or invalid in the URL gets its
 * default.
 */
export const createUrlFilters = <F extends OverviewFilters>({
  defaults,
  storageKey,
  pageSizes,
  textParams = {},
  dateParams = {},
  listParams = {},
  choiceParams = {},
  sortValues
}: Config<F>) => {
  const parse = (params: URLSearchParams): F => {
    const filters = structuredClone(defaults)
    const set = (key: keyof F, value: unknown) => {
      ;(filters as Record<keyof F, unknown>)[key] = value
    }

    entriesOf(textParams).forEach(([key, param]) => {
      const value = params.get(param)
      if (value !== null) set(key, value)
    })
    entriesOf(dateParams).forEach(([key, param]) => {
      const value = params.get(param) ?? ""
      if (DATE.test(value)) set(key, value)
    })
    entriesOf(listParams).forEach(([key, param]) => {
      set(key, params.getAll(param))
    })
    entriesOf(choiceParams).forEach(([key, { param, values }]) => {
      const value = keyOfValue(values, params.get(param))
      if (value !== undefined) set(key, value)
    })

    const page = Number(params.get(PAGE_PARAM))
    if (Number.isInteger(page) && page > 0) filters.pagination.page = page
    const pageSize = Number(params.get(PAGE_SIZE_PARAM))
    if (pageSizes.includes(pageSize)) filters.pagination.pageSize = pageSize

    // Like the ordering of the API: a minus for descending.
    const sort = params.get(SORT_PARAM) ?? ""
    const isDescending = sort.startsWith("-")
    const dataIndex = keyOfValue(sortValues, sort.slice(isDescending ? 1 : 0))
    if (dataIndex) {
      filters.sorting = {
        dataIndex,
        order: isDescending ? "DESCEND" : "ASCEND"
      }
    }

    return filters
  }

  const serialize = (filters: F) => {
    const params = new URLSearchParams()
    const get = (key: keyof F) => filters[key] as unknown
    const isDefault = (key: keyof F) => get(key) === defaults[key]

    entriesOf(textParams).forEach(([key, param]) => {
      if (!isDefault(key)) params.set(param, get(key) as string)
    })
    entriesOf(dateParams).forEach(([key, param]) => {
      if (!isDefault(key)) params.set(param, get(key) as string)
    })
    entriesOf(listParams).forEach(([key, param]) => {
      ;(get(key) as string[]).forEach((value) => params.append(param, value))
    })
    entriesOf(choiceParams).forEach(([key, { param, values }]) => {
      const value = values[get(key) as string]
      if (!isDefault(key) && value !== undefined) params.set(param, value)
    })

    const { page, pageSize } = filters.pagination
    if (page !== defaults.pagination.page) {
      params.set(PAGE_PARAM, String(page))
    }
    if (pageSize !== defaults.pagination.pageSize) {
      params.set(PAGE_SIZE_PARAM, String(pageSize))
    }

    const { dataIndex, order } = filters.sorting
    const isDefaultSorting =
      dataIndex === defaults.sorting.dataIndex &&
      order === defaults.sorting.order
    if (!isDefaultSorting && sortValues[dataIndex]) {
      params.set(
        SORT_PARAM,
        `${order === "DESCEND" ? "-" : ""}${sortValues[dataIndex]}`
      )
    }

    return params
  }

  /** Whether a filter is not at its default (the sorting and page don't count). */
  const hasActive = (filters: F, keys = Object.keys(defaults) as (keyof F)[]) =>
    keys.some(
      (key) =>
        key !== "sorting" &&
        key !== "pagination" &&
        JSON.stringify(filters[key]) !== JSON.stringify(defaults[key])
    )

  // The last filters of this tab, for a link to the overview without filters
  // (the menu, a breadcrumb): you come back to what you were looking at.
  const getLastSearch = () => {
    try {
      return window.sessionStorage.getItem(storageKey) ?? ""
    } catch {
      return ""
    }
  }

  const setLastSearch = (search: string) => {
    try {
      window.sessionStorage.setItem(storageKey, search)
    } catch {
      // Without storage the filters are only in the URL.
    }
  }

  type Update = Partial<F> | ((filters: F) => Partial<F>)

  /** The filters in the URL, and a function to change them. */
  const useFilters = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = useMemo(() => parse(searchParams), [searchParams])

    const update = useCallback(
      (change: Update) =>
        setSearchParams(
          (current) => {
            const currentFilters = parse(current)
            const next = serialize({
              ...currentFilters,
              ...(typeof change === "function"
                ? change(currentFilters)
                : change)
            })
            setLastSearch(next.toString())
            return next
          },
          // A filter is no step in the history: "back" leaves the overview.
          { replace: true }
        ),
      [setSearchParams]
    )

    return { filters, update }
  }

  return {
    parse,
    serialize,
    hasActive,
    getLastSearch,
    setLastSearch,
    useFilters
  }
}

export default createUrlFilters
