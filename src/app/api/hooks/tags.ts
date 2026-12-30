import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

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
