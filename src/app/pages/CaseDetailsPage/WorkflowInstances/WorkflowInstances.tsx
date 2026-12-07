import { Column, Paragraph } from "@amsterdam/design-system-react"
import { useWorkflowInstances } from "app/state/rest"
import { Table } from "app/components"
import columns from "./columns"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

/** All processes started on a case, the finished ones too. */
export const WorkflowInstances: React.FC<Props> = ({ caseId }) => {
  const [data, { isBusy }] = useWorkflowInstances(caseId)

  return (
    <Column gap="large">
      <Paragraph>
        Dit overzicht toont alle processen die op deze zaak zijn gestart,
        inclusief afgeronde processen. Als een zaak wordt afgesloten, worden
        alle processen verwijderd.
      </Paragraph>
      <Table
        columns={columns}
        data={data}
        loading={isBusy}
        numLoadingRows={3}
        pagination={false}
        emptyPlaceholder="Geen workflow processen beschikbaar."
      />
    </Column>
  )
}

export default WorkflowInstances
