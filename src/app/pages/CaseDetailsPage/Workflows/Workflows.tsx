import { useWorkflows } from "app/api/hooks"
import { Table } from "app/components"
import getColumns from "./columns"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

/**
 * The open tasks of a case, of all its workflows in one table: a workflow
 * means nothing to the user. The first due date first.
 */
export const Workflows: React.FC<Props> = ({ caseId }) => {
  const { data, isLoading } = useWorkflows(caseId)
  const columns = getColumns(caseId)

  if (isLoading) {
    return <Table columns={columns} loading numLoadingRows={3} />
  }

  const workflows = data ?? []
  const tasks = workflows
    .flatMap(({ tasks = [] }) => tasks as CustomCaseUserTask[])
    .sort(
      (a, b) =>
        (a.due_date ?? "").localeCompare(b.due_date ?? "") ||
        a.name.localeCompare(b.name, "nl")
    )

  return (
    <Table
      columns={columns}
      data={tasks}
      pagination={false}
      emptyPlaceholder="Er zijn geen open taken."
    />
  )
}

export default Workflows
