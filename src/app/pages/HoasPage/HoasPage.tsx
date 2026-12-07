import { useState } from "react"
import { Column, Grid } from "@amsterdam/design-system-react"
import { Table, PageHeading, ActiveFilters } from "app/components"
import { useNavigateWithModifier } from "app/hooks"
import { useHomeownerAssociations } from "app/state/rest"
import { RestoreLastSearch } from "app/routing/RestoreLastSearch"
import getColumns from "./columns"
import HoasFilters from "./HoasFilters"
import {
  getLastHoasSearch,
  setLastHoasSearch,
  useHoasFilters
} from "./useHoasFilters"

const columns = getColumns()

const Hoas: React.FC = () => {
  const { filters, update } = useHoasFilters()
  const navigateWithModifier = useNavigateWithModifier()
  const [dataSource, { isBusy }] = useHomeownerAssociations(filters)

  // The last known number stays while the next page or filter loads.
  const [count, setCount] = useState(0)
  if (dataSource && dataSource.count !== count) {
    setCount(dataSource.count)
  }

  return (
    <>
      <PageHeading label={`VvE-overzicht (${count})`} />
      <Grid.Cell span="all">
        <Column gap="large">
          <HoasFilters />
          <ActiveFilters
            contextName="hoas"
            filters={filters}
            // Like any change of a filter: back to page 1.
            onChange={(change) =>
              update(({ pagination }) => ({
                ...change,
                pagination: { ...pagination, page: 1 }
              }))
            }
          />
          <Table
            columns={columns}
            data={dataSource?.results ?? []}
            loading={isBusy}
            // As many as a page has, so the table keeps its height.
            numLoadingRows={Math.min(filters.pagination.pageSize, 25)}
            emptyPlaceholder="Er zijn geen VvE's gevonden voor de gekozen filters."
            onClickRow={(obj, _index, e) =>
              navigateWithModifier(e, `/vve/${obj.id}`)
            }
            onChange={({ page = 1 }) =>
              update(({ pagination }) => ({
                pagination: { ...pagination, page }
              }))
            }
            pagination={{
              page: filters.pagination.page,
              pageSize: filters.pagination.pageSize,
              collectionSize: count || 1
            }}
          />
        </Column>
      </Grid.Cell>
    </>
  )
}

export const HoasPage: React.FC = () => (
  <RestoreLastSearch
    getLastSearch={getLastHoasSearch}
    setLastSearch={setLastHoasSearch}
  >
    <Hoas />
  </RestoreLastSearch>
)

export default HoasPage
