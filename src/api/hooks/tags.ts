import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "@/api/useApiFetch"
import { queryKeys } from "@/api/queryKeys"
import { makeApiUrl } from "@/api/utils/makeApiUrl"

export type Tag = components["schemas"]["Tag"]

/** All tags a HOA can have, by name (the order of the API). */
export const useTags = ({ enabled = true } = {}) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.tags.list(),
    queryFn: () => fetch<Tag[]>(makeApiUrl("tags")),
    enabled
  })
}
