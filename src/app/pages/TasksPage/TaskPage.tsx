import { useMemo, useState } from "react"
import { Column, Grid } from "@amsterdam/design-system-react"
import { useNavigateWithModifier, useVisibleColumns } from "app/hooks"
import { PageHeading, Table, ActiveFilters } from "app/components"
import { useTasks } from "app/api/hooks"
import { RestoreLastSearch } from "app/routing/RestoreLastSearch"
import getColumns, { DEFAULT_COLUMNS } from "./columns"
import TasksFilters from "./TasksFilters"
import {
  getLastTasksSearch,
  setLastTasksSearch,
  useTasksFilters
} from "./useTasksFilters"

// Always visible, whatever the column settings say.
const ALWAYS_VISIBLE = ["case.prefixed_dossier_id", "case.id"]

const Tasks: React.FC = () => {
  const visibleColumns = useVisibleColumns("zwd.tasksColumns", DEFAULT_COLUMNS)
  const { columnsVisible } = visibleColumns
  const { filters, update } = useTasksFilters()
  const navigateWithModifier = useNavigateWithModifier()
  const { data: dataSource, isLoading } = useTasks(filters)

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
      <PageHeading label={`Takenoverzicht (${count})`} />
      <Grid.Cell span="all">
        <Column gap="large">
          <TasksFilters visibleColumns={visibleColumns} />
          <ActiveFilters
            contextName="tasks"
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
            emptyPlaceholder="Er zijn geen taken gevonden voor de gekozen filters."
            onClickRow={(obj, _index, e) =>
              navigateWithModifier(e, `/zaken/${obj.case.id}`)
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

export const TasksPage: React.FC = () => (
  <RestoreLastSearch
    getLastSearch={getLastTasksSearch}
    setLastSearch={setLastTasksSearch}
  >
    <Tasks />
  </RestoreLastSearch>
)

export default TasksPage
