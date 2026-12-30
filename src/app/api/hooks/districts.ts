import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

export const useDistricts = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.districts.list(),
    queryFn: () =>
      fetch<components["schemas"]["District"][]>(makeApiUrl("districts"))
  })
}

export const useNeighborhoods = () => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.neighborhoods.list(),
    queryFn: () =>
      fetch<components["schemas"]["Neighborhood"][]>(
        makeApiUrl("neighborhoods")
      )
  })
}
