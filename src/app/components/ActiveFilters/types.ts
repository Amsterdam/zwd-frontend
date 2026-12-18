type FilterType = "array" | "select" | "date" | "search" | "boolean"

type FilterLabelHelpers = {
  advisors?: components["schemas"]["CaseAdvisor"][]
  caseCloseReasons?: components["schemas"]["CaseCloseReason"][]
  fases?: components["schemas"]["Fase"][]
  tags?: components["schemas"]["Tag"][]
}

type FilterConfig = {
  key: string
  type: FilterType
  contexts: ("cases" | "tasks" | "hoas")[]
  getLabel: (value: string, helpers?: FilterLabelHelpers) => string
}

export type FilterConfigs = Record<string, FilterConfig>

export type FilterChip = {
  key: string
  label: string
  value: string
}

export type FilterValue = string | string[] | undefined
