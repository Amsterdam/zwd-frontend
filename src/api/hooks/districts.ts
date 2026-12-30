import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "@/api/useApiFetch"
import { queryKeys } from "@/api/queryKeys"
import { makeApiUrl } from "@/api/utils/makeApiUrl"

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
