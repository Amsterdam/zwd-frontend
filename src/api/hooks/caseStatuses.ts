import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "@/api/useApiFetch"
import { queryKeys } from "@/api/queryKeys"
import { makeApiUrl } from "@/api/utils/makeApiUrl"

export const useCaseStatuses = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.caseStatuses.list(),
    queryFn: () =>
      fetch<components["schemas"]["CaseStatus"][]>(makeApiUrl("case-statuses"))
  })
}
