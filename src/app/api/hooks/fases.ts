import { useQuery } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

export type Fase = components["schemas"]["Fase"]

/** The fases in their order (by position): the order of the phases of a HOA. */
export const sortFases = (fases: Fase[]): Fase[] =>
  [...fases].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))

export const useFases = ({ enabled = true } = {}) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.fases.list(),
    queryFn: () => fetch<Fase[]>(makeApiUrl("fases")),
    select: sortFases,
    enabled
  })
}
