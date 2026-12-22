import { useCallback } from "react"
import type { Options } from "./"
import type { RequestError } from "./hooks/useRequest"
import { makeApiUrl, useErrorHandler } from "./hooks/utils"
import useApiRequest from "./hooks/useApiRequest"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import { getOrderingQueryParam, cleanParamObject } from "./utils"

// Only what the API can sort on (ordering_fields in zwd-backend).
export const SORTING_INDEX_MAPPING: Record<string, string> = {
  id: "id",
  "homeowner_association.name": "homeowner_association__name",
  legacy_id: "legacy_id",
  request_date: "request_date",
  status: "status",
  updated: "updated"
}

/** The filters, sorting and page of the cases overview (see useCasesFilters). */
export type CasesQuery = {
  adviceType: string
  advisor: string[]
  applicationType: string
  caseCloseReason: string[]
  district: string[]
  endDateRangeAfter: string
  endDateRangeBefore: string
  isClosedFilter: string
  isSmallHoa: string
  neighborhood: string[]
  requestDateRangeAfter: string
  requestDateRangeBefore: string
  searchString: string
  sorting: TABLE.Sorting
  status: string[]
}

/** The query parameters of the API for the cases overview (and its Excel). */
export const getCasesQueryParams = (
  query: CasesQuery
): Record<string, Value> => ({
  advice_type: query.adviceType,
  application_type: query.applicationType,
  request_date_range_after: query.requestDateRangeAfter,
  request_date_range_before: query.requestDateRangeBefore,
  end_date_range_after: query.endDateRangeAfter,
  end_date_range_before: query.endDateRangeBefore,
  closed: query.isClosedFilter,
  district: query.district,
  is_small_hoa: query.isSmallHoa,
  neighborhood: query.neighborhood,
  advisor: query.advisor,
  case_close_reason: query.caseCloseReason,
  search: query.searchString,
  status: query.status,
  ordering: getOrderingQueryParam(query.sorting, SORTING_INDEX_MAPPING)
})

export const useCases = (
  query: CasesQuery & { pagination: TABLE.Pagination },
  options?: Options
) => {
  const handleError = useErrorHandler()
  const { pagination } = query

  const queryString = stringifyQueryParams(
    cleanParamObject({
      page: pagination.page ?? 1,
      page_size: pagination.pageSize ?? 25,
      ...getCasesQueryParams(query)
    })
  )

  return useApiRequest<components["schemas"]["PaginatedCaseListList"]>({
    ...options,
    url: `${makeApiUrl("cases")}${queryString}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCase = (
  id?: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["Case"]>({
    ...options,
    lazy: id === undefined,
    url: `${makeApiUrl("cases", id)}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseCreate = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<CaseCreateInput>({
    lazy: true,
    ...options,
    url: `${makeApiUrl("cases")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useWorkflows = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseWorkflow"][]>({
    ...options,
    lazy: id === undefined || options?.lazy,
    url: `${makeApiUrl("cases", id, "workflows")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useWorkflowInstances = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseWorkflowInstance"][]>({
    ...options,
    lazy: id === undefined || options?.lazy,
    url: `${makeApiUrl("cases", id, "workflow-instances")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useTaskComplete = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["GenericCompletedTaskCreate"]>({
    ...options,
    url: makeApiUrl("generic-tasks", "complete"),
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useTaskCompleteFileUpload = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["GenericCompletedTaskCreate"]>({
    ...options,
    url: makeApiUrl("generic-tasks", "complete-file-task"),
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseProcesses = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["WorkflowOption"][]>({
    ...options,
    url: `${makeApiUrl("cases", id, "processes")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseProcessesStart = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["StartWorkflow"]>({
    ...options,
    url: `${makeApiUrl("cases", id, "processes", "start")}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseEvents = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<CaseEvent[]>({
    ...options,
    url: `${makeApiUrl("cases", id, "events")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseDocuments = (
  id: components["schemas"]["Case"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseDocument"][]>({
    ...options,
    url: `${makeApiUrl("cases", id, "documents")}`,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

/**
 * Uploads a document to a case. `onError` gets the error of a failed upload
 * (after it is logged), so the dialog can say why it failed.
 */
export const useCaseDocumentUpload = (
  onError?: (error: RequestError) => void,
  options?: Options
) => {
  const logError = useErrorHandler()
  const handleError = useCallback(
    (error: RequestError) => {
      logError(error)
      onError?.(error)
    },
    [logError, onError]
  )
  return useApiRequest<components["schemas"]["CaseDocument"]>({
    ...options,
    url: `${makeApiUrl("cases", "documents")}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseDocumentUpdate = (
  id: components["schemas"]["Case"]["id"],
  docId: components["schemas"]["CaseDocument"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseDocument"]>({
    ...options,
    url: `${makeApiUrl("cases", id, "documents", docId, "update-name")}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseDocumentDelete = (
  id: components["schemas"]["Case"]["id"],
  docId: components["schemas"]["CaseDocument"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseDocument"]>({
    ...options,
    url: `${makeApiUrl("cases", id, "documents", docId)}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseCloseReasons = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseCloseReason"][]>({
    ...options,
    url: makeApiUrl("case-close", "reasons"),
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useCaseClose = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["CaseClose"]>({
    ...options,
    url: makeApiUrl("case-close"),
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}
