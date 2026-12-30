import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { CloseIcon, FilterIcon } from "@amsterdam/design-system-react-icons"
import {
  ColumnSettings,
  DistrictFilter,
  FaseFilter,
  PageSizeFilter,
  Search,
  BooleanStatusFilter,
  CountSelectFilter,
  NeighborhoodFilter,
  DownloadHoaExcel,
  SortingFilter,
  TagFilter
} from "app/components"
import styles from "app/components/Filters/filters.module.css"
import type { VisibleColumns } from "app/hooks"
import getColumns from "./columns"
import sortingOptions from "./sortingOptions"
import {
  type HoasFilters as Filters,
  defaultHoasFilters as defaults,
  hasActiveHoasFilters,
  useHoasFilters
} from "./useHoasFilters"

// The filters behind "Alle filters".
const moreFilters: (keyof Filters)[] = ["fase", "tag"]

type Props = {
  visibleColumns: VisibleColumns
}

/**
 * The search, the filters and the sorting of the HOA overview, in one
 * wrapping row above the table (as in zaken-frontend). A filter applies as
 * soon as you change it; the less used ones are behind "Alle filters".
 */
export const HoasFilters: React.FC<Props> = ({ visibleColumns }) => {
  const { filters, update } = useHoasFilters()

  // Open when one of them is in use, e.g. after following a link.
  const [showAllFilters, setShowAllFilters] = useState(() =>
    hasActiveHoasFilters(filters, moreFilters)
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
        placeholder="Zoek op ID, Excel ID of statutaire naam"
      />
      <DistrictFilter
        value={filters.district}
        onChangeFilter={(value) => onChangeFilter("district", value)}
      />
      <NeighborhoodFilter
        value={filters.neighborhood}
        onChangeFilter={(value) => onChangeFilter("neighborhood", value)}
      />
      <BooleanStatusFilter
        label="VvE grootte"
        allLabel="Alle VvE's"
        trueLabel="Kleine VvE's"
        falseLabel="Grote VvE's"
        onChangeFilter={(value) => onChangeFilter("isSmallHoa", value)}
        value={filters.isSmallHoa}
      />
      <CountSelectFilter
        label="Cursisten"
        value={filters.participantCount}
        onChangeFilter={(value) => onChangeFilter("participantCount", value)}
      />
      <CountSelectFilter
        label="Brieven"
        value={filters.letterCount}
        onChangeFilter={(value) => onChangeFilter("letterCount", value)}
      />
      {showAllFilters && (
        <>
          <FaseFilter
            value={filters.fase}
            onChangeFilter={(value) => onChangeFilter("fase", value)}
          />
          <TagFilter
            value={filters.tag}
            onChangeFilter={(value) => onChangeFilter("tag", value)}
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
      {hasActiveHoasFilters(filters) && (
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
        <DownloadHoaExcel filters={filters} />
      </div>
      <div className={styles.alignWithInputs}>
        <ColumnSettings
          columns={getColumns()}
          mandatoryColumn="name"
          visibleColumns={visibleColumns}
        />
      </div>
    </div>
  )
}

export default HoasFilters
