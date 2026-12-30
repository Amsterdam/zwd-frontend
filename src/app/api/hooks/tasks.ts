import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import { makeApiUrl } from "app/api/utils/makeApiUrl"
import { cleanParamObject } from "app/api/utils/cleanParamObject"
import { getOrderingQueryParam } from "app/api/utils/getOrderingQueryParam"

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
  query: TasksQuery & { pagination: TABLE.Pagination }
) => {
  const fetch = useApiFetch()
  const { pagination } = query
  const queryParams: Record<string, Value> = {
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
  const params = cleanParamObject(queryParams)

  return useQuery({
    queryKey: queryKeys.tasks.list(params),
    queryFn: () =>
      fetch<components["schemas"]["PaginatedCaseUserTaskListList"]>(
        `${makeApiUrl("tasks")}${stringifyQueryParams(params)}`
      )
  })
}

/** The names of the open tasks, to filter on. */
export const useTaskNames = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.tasks.names(),
    queryFn: () => fetch<string[]>(makeApiUrl("tasks", "names"))
  })
}
