import type { Options } from "."
import { makeApiUrl, useErrorHandler } from "./hooks/utils"
import useApiRequest from "./hooks/useApiRequest"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import getOrderingQueryParam from "./utils/getOrderingQueryParam"
import { cleanParamObject } from "./utils"

// Only what the API can sort on (ordering_fields in zwd-backend).
const SORTING_INDEX_MAPPING: Record<string, string> = {
  created: "created",
  name: "name",
  "case.homeowner_association.name": "homeowner_association_name"
}

/** The filters and sorting of the tasks overview (see useTasksFilters). */
export type TasksQuery = {
  adviceType: string
  advisor: string[]
  applicationType: string
  district: string[]
  isSmallHoa: string
  neighborhood: string[]
  requestDateRangeAfter: string
  requestDateRangeBefore: string
  searchString: string
  sorting: TABLE.Sorting
  status: string[]
  taskName: string
}

export const useTasks = (
  query: TasksQuery & { pagination: TABLE.Pagination },
  options?: Options
) => {
  const handleError = useErrorHandler()
  const { pagination } = query

  const params: Record<string, Value> = {
    page: pagination.page ?? 1,
    page_size: pagination.pageSize ?? 25,
    district: query.district,
    neighborhood: query.neighborhood,
    search: query.searchString,
    name: query.taskName,
    status: query.status,
    advice_type: query.adviceType,
    advisor: query.advisor,
    application_type: query.applicationType,
    request_date_range_after: query.requestDateRangeAfter,
    request_date_range_before: query.requestDateRangeBefore,
    is_small_hoa: query.isSmallHoa,
    ordering: getOrderingQueryParam(query.sorting, SORTING_INDEX_MAPPING)
  }
  const queryString = stringifyQueryParams(cleanParamObject(params))

  return useApiRequest<components["schemas"]["PaginatedCaseUserTaskListList"]>({
    ...options,
    url: `${makeApiUrl("tasks")}${queryString}`,
    groupName: "tasks",
    handleError,
    isProtected: true
  })
}

export const useTask = (id: CustomCaseUserTask["id"], options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<CustomCaseUserTask>({
    ...options,
    url: `${makeApiUrl("tasks", id)}`,
    groupName: "tasks",
    handleError,
    isProtected: true
  })
}

export const useTaskNames = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<string[]>({
    ...options,
    url: `${makeApiUrl("tasks", "names")}`,
    groupName: "tasks",
    handleError,
    isProtected: true
  })
}
