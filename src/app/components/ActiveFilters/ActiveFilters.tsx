import { useMemo } from "react"
import { Row } from "@amsterdam/design-system-react"
import { CloseIcon } from "@amsterdam/design-system-react-icons"
import { useAdvisorsList, useFases, useTags } from "app/api/hooks"
import { useCaseCloseReasons } from "app/state/rest"
import { FILTER_CONFIGS } from "./filterConfigs"
import { FilterValue, FilterChip } from "./types"
import styles from "./ActiveFilters.module.css"

type Props = {
  /** Which filters of FILTER_CONFIGS belong to the overview. */
  contextName: "cases" | "tasks" | "hoas"
  /** The current filters, by the keys of FILTER_CONFIGS. */
  filters: Record<string, unknown>
  /** Called with the filter without the removed value. */
  onChange: (update: Record<string, string | string[]>) => void
}

const getFilterValue = (
  filters: Record<string, unknown>,
  key: string
): FilterValue => filters[key] as FilterValue

export const ActiveFilters: React.FC<Props> = ({
  contextName,
  filters,
  onChange
}) => {
  const { data: advisors } = useAdvisorsList()
  const [caseCloseReasons] = useCaseCloseReasons()
  // Only the HOA overview filters on these.
  const enabled = contextName === "hoas"
  const { data: fases } = useFases({ enabled })
  const { data: tags } = useTags({ enabled })
  const labelHelpers = useMemo(
    () => ({ advisors, caseCloseReasons, fases, tags }),
    [advisors, caseCloseReasons, fases, tags]
  )

  const removeFilter = (key: string, valueToRemove?: string) => {
    const config = FILTER_CONFIGS[key]
    const update: Record<string, string | string[]> = {}

    switch (config?.type) {
      case "array": {
        const currentValue = getFilterValue(filters, key)
        update[key] = Array.isArray(currentValue)
          ? currentValue.filter((v) => v !== valueToRemove)
          : []
        break
      }
      default:
        update[key] = ""
        break
    }

    onChange(update)
  }

  const activeFilterChips = useMemo(() => {
    const chips: FilterChip[] = []

    Object.entries(FILTER_CONFIGS).forEach(([key, config]) => {
      if (!config.contexts.includes(contextName)) {
        return
      }

      const value = getFilterValue(filters, key)

      if (!value || value === "") {
        return
      }

      // Handle array filters
      if (config.type === "array") {
        if (Array.isArray(value) && value.length > 0) {
          value.forEach((v) => {
            chips.push({
              key,
              label: config.getLabel(v, labelHelpers),
              value: v
            })
          })
        }
        // Handle single-value filters
      } else {
        chips.push({
          key,
          label: config.getLabel(value as string, labelHelpers),
          value: value as string
        })
      }
    })

    return chips
  }, [filters, labelHelpers, contextName])

  if (activeFilterChips.length === 0) {
    return null
  }

  return (
    <Row className={styles.activeFilters} wrap gap="small">
      {activeFilterChips.map((filter, index) => (
        <button
          key={`${filter.key}-${filter.value}-${index}`}
          className={styles.filterChip}
          onClick={() => removeFilter(filter.key, filter.value)}
          type="button"
          aria-label={`Verwijder filter: ${filter.label}`}
        >
          <span>{filter.label}</span>
          <CloseIcon className={styles.closeIcon} />
        </button>
      ))}
    </Row>
  )
}

export default ActiveFilters
