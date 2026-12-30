import { useMemo, useState } from "react"
import { Column, Grid } from "@amsterdam/design-system-react"
import { useCases } from "app/api/hooks"
import { Table, PageHeading, ActiveFilters } from "app/components"
import { useNavigateWithModifier, useVisibleColumns } from "app/hooks"
import { RestoreLastSearch } from "app/routing/RestoreLastSearch"
import getColumns, { DEFAULT_COLUMNS } from "./columns"
import CasesFilters from "./CasesFilters"
import {
  getLastCasesSearch,
  setLastCasesSearch,
  useCasesFilters
} from "./useCasesFilters"

// Always visible, whatever the column settings say.
const ALWAYS_VISIBLE = ["prefixed_dossier_id", "id"]

const Cases: React.FC = () => {
  const visibleColumns = useVisibleColumns("zwd.casesColumns", DEFAULT_COLUMNS)
  const { columnsVisible } = visibleColumns
  const { filters, update } = useCasesFilters()
  const navigateWithModifier = useNavigateWithModifier()
  const { data: dataSource, isLoading } = useCases(filters)

  // The last known number stays while the next page or filter loads.
  const [count, setCount] = useState(0)
  if (dataSource && dataSource.count !== count) {
    setCount(dataSource.count)
  }

  const columns = useMemo(
    () =>
      getColumns().filter(
        ({ dataIndex = "" }) =>
          ALWAYS_VISIBLE.includes(dataIndex) ||
          columnsVisible.includes(dataIndex)
      ),
    [columnsVisible]
  )

  return (
    <>
      <PageHeading label={`Zakenoverzicht (${count})`} />
      <Grid.Cell span="all">
        <Column gap="large">
          <CasesFilters visibleColumns={visibleColumns} />
          <ActiveFilters
            contextName="cases"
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
            loading={isLoading}
            // As many as a page has, so the table keeps its height.
            numLoadingRows={Math.min(filters.pagination.pageSize, 25)}
            emptyPlaceholder="Er zijn geen zaken gevonden voor de gekozen filters."
            onClickRow={(obj, _index, e) =>
              navigateWithModifier(e, `/zaken/${obj.id}`)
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

export const CasesPage: React.FC = () => (
  <RestoreLastSearch
    getLastSearch={getLastCasesSearch}
    setLastSearch={setLastCasesSearch}
  >
    <Cases />
  </RestoreLastSearch>
)

export default CasesPage
