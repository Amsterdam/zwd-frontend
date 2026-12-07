import { Column, Paragraph } from "@amsterdam/design-system-react"
import { useWorkflows } from "app/state/rest"
import { Table } from "app/components"
import getColumns from "./columns"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

/** The open tasks of a case: a table for each workflow. */
export const Workflows: React.FC<Props> = ({ caseId }) => {
  const [data, { isBusy }] = useWorkflows(caseId)
  const columns = getColumns(caseId)

  if (isBusy) {
    return <Table columns={columns} loading numLoadingRows={3} />
  }

  const workflows = data ?? []
  if (workflows.length === 0) {
    return <Paragraph>Er zijn geen open taken.</Paragraph>
  }

  return (
    <Column gap="large">
      {workflows.map(({ id, tasks = [] }) => (
        <Table
          key={id}
          columns={columns}
          data={tasks as CustomCaseUserTask[]}
          pagination={false}
          emptyPlaceholder="Geen taken beschikbaar."
        />
      ))}
    </Column>
  )
}

export default Workflows
