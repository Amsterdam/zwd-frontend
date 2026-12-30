import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { CloseIcon, FilterIcon } from "@amsterdam/design-system-react-icons"
import {
  Search,
  PageSizeFilter,
  StatusFilter,
  TaskNameFilter,
  DistrictFilter,
  NeighborhoodFilter,
  ApplicationTypeFilter,
  AdviceTypeFilter,
  AdvisorFilter,
  BooleanStatusFilter,
  DateFilter,
  ColumnSettings,
  SortingFilter
} from "app/components"
import styles from "app/components/Filters/filters.module.css"
import type { VisibleColumns } from "app/hooks"
import getColumns from "./columns"
import sortingOptions from "./sortingOptions"
import {
  type TasksFilters as Filters,
  defaultTasksFilters as defaults,
  hasActiveTasksFilters,
  useTasksFilters
} from "./useTasksFilters"

// The filters behind "Alle filters".
const moreFilters: (keyof Filters)[] = [
  "neighborhood",
  "applicationType",
  "adviceType",
  "advisor",
  "isSmallHoa",
  "requestDateRangeAfter",
  "requestDateRangeBefore"
]

type Props = {
  visibleColumns: VisibleColumns
}

/**
 * The search, the filters and the sorting of the tasks overview, in one
 * wrapping row above the table (as in zaken-frontend). A filter applies as
 * soon as you change it; the less used ones are behind "Alle filters".
 */
export const TasksFilters: React.FC<Props> = ({ visibleColumns }) => {
  const { filters, update } = useTasksFilters()

  // Open when one of them is in use, e.g. after following a link.
  const [showAllFilters, setShowAllFilters] = useState(() =>
    hasActiveTasksFilters(filters, moreFilters)
  )

  // Each change of a filter goes back to page 1.
  const onChangeFilter = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    update(({ pagination }) => ({
      [key]: value,
      pagination: { ...pagination, page: 1 }
    }))

  const onChangeSorting = (sorting: Filters["sorting"]) =>
    update(({ pagination }) => ({
      sorting,
      pagination: { ...pagination, page: 1 }
    }))

  const onChangePageSize = (pageSize: string) =>
    update({ pagination: { page: 1, pageSize: parseInt(pageSize) } })

  // Back to the defaults, the search included; the sorting and the page size stay.
  const onResetFilters = () =>
    update(({ sorting, pagination }) => ({
      ...defaults,
      sorting,
      pagination: { ...pagination, page: 1 }
    }))

  return (
    <div className={styles.filters}>
      <Search
        value={filters.searchString}
        onSearch={(value) => onChangeFilter("searchString", value)}
        placeholder="Zoek op zaak ID of statutaire naam"
      />
      <TaskNameFilter
        value={filters.taskName}
        onChangeFilter={(value) => onChangeFilter("taskName", value)}
      />
      <StatusFilter
        value={filters.status}
        onChangeFilter={(value) => onChangeFilter("status", value)}
      />
      <DistrictFilter
        value={filters.district}
        onChangeFilter={(value) => onChangeFilter("district", value)}
      />
      {showAllFilters && (
        <>
          <NeighborhoodFilter
            value={filters.neighborhood}
            onChangeFilter={(value) => onChangeFilter("neighborhood", value)}
          />
          <ApplicationTypeFilter
            value={filters.applicationType}
            onChangeFilter={(value) => onChangeFilter("applicationType", value)}
          />
          <AdviceTypeFilter
            value={filters.adviceType}
            onChangeFilter={(value) => onChangeFilter("adviceType", value)}
          />
          <AdvisorFilter
            value={filters.advisor}
            onChangeFilter={(value) => onChangeFilter("advisor", value)}
          />
          <BooleanStatusFilter
            label="VvE grootte"
            allLabel="Alle VvE's"
            trueLabel="Kleine VvE's"
            falseLabel="Grote VvE's"
            onChangeFilter={(value) => onChangeFilter("isSmallHoa", value)}
            value={filters.isSmallHoa}
          />
          <DateFilter
            value={filters.requestDateRangeAfter}
            label="Aanvraagdatum na"
            onChangeFilter={(value) =>
              onChangeFilter("requestDateRangeAfter", value)
            }
          />
          <DateFilter
            value={filters.requestDateRangeBefore}
            label="Aanvraagdatum voor"
            onChangeFilter={(value) =>
              onChangeFilter("requestDateRangeBefore", value)
            }
          />
        </>
      )}
      {/* The settings of the view come after the filters. */}
      <SortingFilter
        options={sortingOptions}
        sorting={filters.sorting}
        onChange={onChangeSorting}
      />
      <PageSizeFilter
        value={filters.pagination.pageSize}
        onChangePageSize={onChangePageSize}
      />
      {!showAllFilters && (
        <Button
          className={styles.alignWithInputs}
          icon={FilterIcon}
          iconBefore
          onClick={() => setShowAllFilters(true)}
        >
          Alle filters
        </Button>
      )}
      {hasActiveTasksFilters(filters) && (
        <Button
          className={styles.alignWithInputs}
          icon={CloseIcon}
          iconBefore
          onClick={onResetFilters}
        >
          Wis alle filters
        </Button>
      )}
      <div className={styles.alignWithInputs}>
        <ColumnSettings
          columns={getColumns()}
          mandatoryColumn="case.prefixed_dossier_id"
          visibleColumns={visibleColumns}
        />
      </div>
    </div>
  )
}

export default TasksFilters
