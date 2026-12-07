import { useContext, useEffect, useMemo, useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { Column, Grid } from "@amsterdam/design-system-react"
import { useCases } from "app/state/rest"
import { Table, PageHeading, ActiveFilters } from "app/components"
import { ContextValues } from "app/state/context/ValueProvider"
import { useNavigateWithModifier } from "app/hooks"
import getColumns from "./columns"
import CasesFilters from "./CasesFilters"
import {
  getLastCasesSearch,
  setLastCasesSearch,
  useCasesFilters
} from "./useCasesFilters"

// Always visible, whatever the column settings say.
const ALWAYS_VISIBLE = ["prefixed_dossier_id", "id"]

const Cases: React.FC = () => {
  const { columnsVisible } = useContext(ContextValues)["cases"]
  const { filters, update } = useCasesFilters()
  const navigateWithModifier = useNavigateWithModifier()
  const [dataSource, { isBusy }] = useCases(filters)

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
          <CasesFilters />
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
            loading={isBusy}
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

export const CasesPage: React.FC = () => {
  const { search } = useLocation()

  // A link without filters (the menu, a breadcrumb) brings you back to the
  // filters you had in this tab (as in zaken-frontend).
  const lastSearch = search === "" ? getLastCasesSearch() : ""

  // A URL you arrived on (a shared link) counts as your last filters too.
  useEffect(() => {
    if (search !== "") setLastCasesSearch(search.slice(1))
  }, [search])

  return lastSearch !== "" ? (
    <Navigate to={{ search: lastSearch }} replace />
  ) : (
    <Cases />
  )
}

export default CasesPage
