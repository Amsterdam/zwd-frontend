import { useMemo } from "react"
import type { Options } from "."
import { makeApiUrl, useErrorHandler } from "./hooks/utils"
import useApiRequest from "./hooks/useApiRequest"

export type Fase = components["schemas"]["Fase"]

/** The fases in their order (by position): the order of the phases of a HOA. */
export const sortFases = (fases: Fase[]): Fase[] =>
  [...fases].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))

export const useFases = (options?: Options) => {
  const handleError = useErrorHandler()
  const [data, rest, errors] = useApiRequest<Fase[]>({
    ...options,
    url: `${makeApiUrl("fases")}`,
    groupName: "fases",
    handleError,
    isProtected: true
  })
  const sorted = useMemo(() => (data ? sortFases(data) : undefined), [data])
  return [sorted, rest, errors] as const
}
