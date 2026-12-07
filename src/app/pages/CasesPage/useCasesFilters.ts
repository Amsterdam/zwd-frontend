import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import type { CasesQuery } from "app/state/rest/cases"
import { PAGE_SIZES } from "app/components/Filters/PageSizeFilter/PageSizeFilter"

export type CasesFilters = CasesQuery & {
  pagination: { page: number; pageSize: number }
  sorting: { dataIndex: string; order: TABLE.SortOrder }
}

export const defaultCasesFilters: CasesFilters = {
  adviceType: "",
  advisor: [],
  applicationType: "",
  caseCloseReason: [],
  district: [],
  endDateRangeAfter: "",
  endDateRangeBefore: "",
  // "false": open cases, "true": closed cases, "": all cases.
  isClosedFilter: "false",
  // "true": small HOAs, "false": large HOAs, "": all.
  isSmallHoa: "",
  neighborhood: [],
  pagination: { page: 1, pageSize: 25 },
  requestDateRangeAfter: "",
  requestDateRangeBefore: "",
  searchString: "",
  sorting: { dataIndex: "request_date", order: "DESCEND" },
  status: []
}

// The names and values in the URL are Dutch, like the paths (as in
// zaken-frontend). The filters that are a text, and the ones that are a list,
// with their name in the URL.
const textParams = {
  searchString: "zoekterm",
  adviceType: "adviestype",
  applicationType: "aanvraagtype"
} as const
const dateParams = {
  requestDateRangeAfter: "aanvraagdatumNa",
  requestDateRangeBefore: "aanvraagdatumVoor",
  endDateRangeAfter: "einddatumNa",
  endDateRangeBefore: "einddatumVoor"
} as const
const listParams = {
  status: "status",
  district: "stadsdeel",
  neighborhood: "buurt",
  advisor: "adviseur",
  caseCloseReason: "afsluitreden"
} as const
const CLOSED_PARAM = "toon"
const SMALL_HOA_PARAM = "vveGrootte"
const PAGE_PARAM = "pagina"
const PAGE_SIZE_PARAM = "perPagina"
const SORT_PARAM = "sorteer"

const closedValues: Record<string, string> = {
  false: "open",
  true: "gesloten",
  "": "alle"
}
const smallHoaValues: Record<string, string> = {
  true: "klein",
  false: "groot"
}
// Only what the API can sort on (ordering_fields in zwd-backend).
const sortValues: Record<string, string> = {
  request_date: "aanvraagdatum",
  updated: "gewijzigd",
  "homeowner_association.name": "vve",
  status: "status",
  id: "id",
  legacy_id: "excelId"
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

const keyOfValue = (values: Record<string, string>, value: string | null) =>
  Object.keys(values).find((key) => values[key] === value)

const keysOf = <T extends object>(object: T) =>
  Object.keys(object) as (keyof T)[]

/** The filters in the URL; what is missing or invalid has its default. */
export const parseCasesFilters = (params: URLSearchParams): CasesFilters => {
  const filters = structuredClone(defaultCasesFilters)

  keysOf(textParams).forEach((key) => {
    filters[key] = params.get(textParams[key]) ?? filters[key]
  })
  keysOf(dateParams).forEach((key) => {
    const value = params.get(dateParams[key]) ?? ""
    if (DATE.test(value)) filters[key] = value
  })
  keysOf(listParams).forEach((key) => {
    filters[key] = params.getAll(listParams[key])
  })

  const closed = keyOfValue(closedValues, params.get(CLOSED_PARAM))
  if (closed !== undefined) filters.isClosedFilter = closed
  const smallHoa = keyOfValue(smallHoaValues, params.get(SMALL_HOA_PARAM))
  if (smallHoa !== undefined) filters.isSmallHoa = smallHoa

  const page = Number(params.get(PAGE_PARAM))
  if (Number.isInteger(page) && page > 0) filters.pagination.page = page
  const pageSize = Number(params.get(PAGE_SIZE_PARAM))
  if (PAGE_SIZES.includes(pageSize)) filters.pagination.pageSize = pageSize

  // Like the ordering of the API: a minus for descending.
  const sort = params.get(SORT_PARAM) ?? ""
  const isDescending = sort.startsWith("-")
  const dataIndex = keyOfValue(sortValues, sort.slice(isDescending ? 1 : 0))
  if (dataIndex) {
    filters.sorting = { dataIndex, order: isDescending ? "DESCEND" : "ASCEND" }
  }

  return filters
}

/** The URL of the filters; a filter at its default is left out. */
export const serializeCasesFilters = (filters: CasesFilters) => {
  const params = new URLSearchParams()

  keysOf(textParams).forEach((key) => {
    if (filters[key] !== defaultCasesFilters[key]) {
      params.set(textParams[key], filters[key])
    }
  })
  keysOf(dateParams).forEach((key) => {
    if (filters[key] !== defaultCasesFilters[key]) {
      params.set(dateParams[key], filters[key])
    }
  })
  keysOf(listParams).forEach((key) => {
    filters[key].forEach((value) => params.append(listParams[key], value))
  })
  if (
    filters.isClosedFilter !== defaultCasesFilters.isClosedFilter &&
    closedValues[filters.isClosedFilter]
  ) {
    params.set(CLOSED_PARAM, closedValues[filters.isClosedFilter])
  }
  if (smallHoaValues[filters.isSmallHoa]) {
    params.set(SMALL_HOA_PARAM, smallHoaValues[filters.isSmallHoa])
  }

  const { page, pageSize } = filters.pagination
  if (page !== defaultCasesFilters.pagination.page) {
    params.set(PAGE_PARAM, String(page))
  }
  if (pageSize !== defaultCasesFilters.pagination.pageSize) {
    params.set(PAGE_SIZE_PARAM, String(pageSize))
  }

  const { dataIndex, order } = filters.sorting
  const defaultSorting = defaultCasesFilters.sorting
  const isDefaultSorting =
    dataIndex === defaultSorting.dataIndex && order === defaultSorting.order
  if (!isDefaultSorting && sortValues[dataIndex]) {
    params.set(
      SORT_PARAM,
      `${order === "DESCEND" ? "-" : ""}${sortValues[dataIndex]}`
    )
  }

  return params
}

/** Whether a filter is not at its default (the sorting and page don't count). */
export const hasActiveCasesFilters = (filters: CasesFilters) =>
  keysOf(defaultCasesFilters).some(
    (key) =>
      key !== "sorting" &&
      key !== "pagination" &&
      JSON.stringify(filters[key]) !== JSON.stringify(defaultCasesFilters[key])
  )

// The last filters of this tab, for a link to the overview without filters
// (the menu, a breadcrumb): you come back to what you were looking at.
const STORAGE_KEY = "zwd.casesFilters"

export const getLastCasesSearch = () => {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? ""
  } catch {
    return ""
  }
}

export const setLastCasesSearch = (search: string) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, search)
  } catch {
    // Without storage the filters are only in the URL.
  }
}

type Update =
  Partial<CasesFilters> | ((filters: CasesFilters) => Partial<CasesFilters>)

/**
 * The search, filters, sorting and page of the cases overview. They live in
 * the URL, so a link shows the same list and reloading keeps them.
 */
export const useCasesFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseCasesFilters(searchParams), [searchParams])

  const update = useCallback(
    (change: Update) =>
      setSearchParams(
        (current) => {
          const currentFilters = parseCasesFilters(current)
          const next = serializeCasesFilters({
            ...currentFilters,
            ...(typeof change === "function" ? change(currentFilters) : change)
          })
          setLastCasesSearch(next.toString())
          return next
        },
        // A filter is no step in the history: "back" leaves the overview.
        { replace: true }
      ),
    [setSearchParams]
  )

  return { filters, update }
}

export default useCasesFilters
