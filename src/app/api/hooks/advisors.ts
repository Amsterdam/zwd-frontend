import { useMutation, useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

type CaseId = components["schemas"]["Case"]["id"]
type CaseAdvisor = components["schemas"]["CaseAdvisor"]
type UpdatePayload = components["schemas"]["PatchedUpdateCaseAdvisor"]

/** All advisors. */
export const useAdvisorsList = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.advisors.list(),
    queryFn: () => fetch<CaseAdvisor[]>(makeApiUrl("advisors"))
  })
}

/** The advisors that can be chosen for a case. */
export const useAdvisors = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.advisors.byCase(caseId),
    queryFn: () => fetch<CaseAdvisor[]>(makeApiUrl("cases", caseId, "advisors"))
  })
}

/**
 * Sets the advisor of a case. Invalidates nothing: the lists of advisors stay
 * the same, and the case is fetched again when its task is completed after this.
 */
export const useUpdateAdvisor = (caseId: CaseId) => {
  const fetch = useApiFetch()

  return useMutation({
    mutationFn: (data: UpdatePayload) =>
      fetch<UpdatePayload>(makeApiUrl("cases", caseId, "advisor"), {
        method: "PATCH",
        data
      })
  })
}
