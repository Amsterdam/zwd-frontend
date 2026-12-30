import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import { makeApiUrl } from "app/api/utils/makeApiUrl"
import { cleanParamObject } from "app/api/utils/cleanParamObject"
import { getOrderingQueryParam } from "app/api/utils/getOrderingQueryParam"

type CaseId = components["schemas"]["Case"]["id"]

// Only what the API can sort on (ordering_fields in zwd-backend).
const SORTING_INDEX_MAPPING: Record<string, string> = {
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
  query: CasesQuery & { pagination: TABLE.Pagination }
) => {
  const fetch = useApiFetch()
  const { pagination } = query
  const params = cleanParamObject({
    page: pagination.page ?? 1,
    page_size: pagination.pageSize ?? 25,
    ...getCasesQueryParams(query)
  })

  return useQuery({
    queryKey: queryKeys.cases.list(params),
    queryFn: () =>
      fetch<components["schemas"]["PaginatedCaseListList"]>(
        `${makeApiUrl("cases")}${stringifyQueryParams(params)}`
      )
  })
}

export const useCase = (caseId?: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.detail(caseId),
    queryFn: () =>
      fetch<components["schemas"]["Case"]>(makeApiUrl("cases", caseId)),
    enabled: caseId !== undefined,
    // A case that does not exist: the page says so (the 404 page).
    meta: { globalErrorToast: (error) => error.status !== 404 }
  })
}

export const useWorkflows = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.workflows(caseId),
    queryFn: () =>
      fetch<components["schemas"]["CaseWorkflow"][]>(
        makeApiUrl("cases", caseId, "workflows")
      )
  })
}

export const useWorkflowInstances = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.workflowInstances(caseId),
    queryFn: () =>
      fetch<components["schemas"]["CaseWorkflowInstance"][]>(
        makeApiUrl("cases", caseId, "workflow-instances")
      )
  })
}

/** The processes that can be started on a case. */
export const useCaseProcesses = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.processes(caseId),
    queryFn: () =>
      fetch<components["schemas"]["WorkflowOption"][]>(
        makeApiUrl("cases", caseId, "processes")
      )
  })
}

export const useCaseEvents = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.events(caseId),
    queryFn: () => fetch<CaseEvent[]>(makeApiUrl("cases", caseId, "events"))
  })
}

export const useCaseDocuments = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.cases.documents(caseId),
    queryFn: () =>
      fetch<components["schemas"]["CaseDocument"][]>(
        makeApiUrl("cases", caseId, "documents")
      )
  })
}

export const useCaseCloseReasons = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.caseCloseReasons.list(),
    queryFn: () =>
      fetch<components["schemas"]["CaseCloseReason"][]>(
        makeApiUrl("case-close", "reasons")
      )
  })
}

/**
 * Refetches what shows a case after a change: the case with everything below it
 * (its tasks, documents, history, ...), the overviews of cases and tasks, and
 * the HOAs (their cases, and their contacts after a new case). Only what is on
 * the page is fetched right away, the rest when it is shown again.
 *
 * Not awaited: see useInvalidateCommunicationNotes.
 */
const useInvalidateCase = (caseId?: CaseId) => {
  const queryClient = useQueryClient()

  return () => {
    const keys = [
      ...(caseId === undefined ? [] : [queryKeys.cases.detail(caseId)]),
      queryKeys.cases.listAll,
      queryKeys.tasks.all,
      queryKeys.hoas.all
    ]
    keys.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }))
  }
}

export const useCaseCreate = () => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase()

  return useMutation({
    mutationFn: (data: CaseCreateInput) =>
      fetch<{ id?: CaseId } | null>(makeApiUrl("cases"), {
        method: "POST",
        data
      }),
    onSuccess,
    // The page has a message of its own.
    meta: { globalErrorToast: false }
  })
}

/** Starts a process on a case: an extra task. */
export const useCaseProcessesStart = (caseId: CaseId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      fetch<unknown>(makeApiUrl("cases", caseId, "processes", "start"), {
        method: "POST",
        data
      }),
    onSuccess
  })
}

export const useTaskComplete = (caseId: CaseId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      fetch<unknown>(makeApiUrl("generic-tasks", "complete"), {
        method: "POST",
        data
      }),
    onSuccess
  })
}

/** Completes a task that asks for a document, with that document. */
export const useTaskCompleteFileUpload = (caseId: CaseId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (formData: FormData) =>
      fetch<unknown>(makeApiUrl("generic-tasks", "complete-file-task"), {
        method: "POST",
        formData
      }),
    onSuccess
  })
}

export const useCaseClose = (caseId: CaseId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (
      data: Omit<components["schemas"]["CaseClose"], "id" | "created">
    ) => fetch<unknown>(makeApiUrl("case-close"), { method: "POST", data }),
    onSuccess
  })
}

export const useCaseDocumentUpload = (caseId: CaseId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (formData: FormData) =>
      fetch<components["schemas"]["CaseDocument"]>(
        makeApiUrl("cases", "documents"),
        { method: "POST", formData }
      ),
    onSuccess,
    // The dialog says why it failed.
    meta: { globalErrorToast: false }
  })
}

export const useCaseDocumentUpdate = (
  caseId: CaseId,
  docId: components["schemas"]["CaseDocument"]["id"]
) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: (data: { name: string }) =>
      fetch<components["schemas"]["CaseDocument"]>(
        makeApiUrl("cases", caseId, "documents", docId, "update-name"),
        { method: "PATCH", data }
      ),
    onSuccess
  })
}

export const useCaseDocumentDelete = (
  caseId: CaseId,
  docId: components["schemas"]["CaseDocument"]["id"]
) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCase(caseId)

  return useMutation({
    mutationFn: () =>
      fetch<null>(makeApiUrl("cases", caseId, "documents", docId), {
        method: "DELETE"
      }),
    onSuccess
  })
}
