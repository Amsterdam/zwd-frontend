import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

/** The HOA of an address. */
export const useHomeownerAssociationByBagId = (bagId?: string) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.byBagId(bagId),
    queryFn: () =>
      fetch<components["schemas"]["HomeownerAssociation"]>(
        makeApiUrl("address", bagId, "homeowner-association")
      ),
    enabled: bagId !== undefined,
    // Not every address has a HOA: then the page says so itself.
    meta: { globalErrorToast: (error) => error.status !== 404 }
  })
}
