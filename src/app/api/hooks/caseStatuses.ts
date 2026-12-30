import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

export const useCaseStatuses = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.caseStatuses.list(),
    queryFn: () =>
      fetch<components["schemas"]["CaseStatus"][]>(makeApiUrl("case-statuses"))
  })
}
