import { useMemo } from "react"
import { Table } from "app/components"
import { useCommunicationNotes } from "app/state/rest"
import { createColumns } from "./columns"

type CommunicationNotesTableProps = {
  hoaId: number
}

export const CommunicationNotesTable: React.FC<
  CommunicationNotesTableProps
> = ({ hoaId }) => {
  const [communicationNotes, { isBusy }] = useCommunicationNotes(hoaId)

  // A fixed order: the newest first (without a date last).
  const sortedNotes = useMemo(
    () =>
      [
        ...((communicationNotes ??
          []) as components["schemas"]["HomeownerAssociationCommunicationNote"][])
      ].sort(
        (a, b) =>
          new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime()
      ),
    [communicationNotes]
  )

  return (
    <Table
      data={sortedNotes}
      columns={createColumns(hoaId)}
      emptyPlaceholder="Geen contactmeldingen gevonden"
      loading={isBusy}
    />
  )
}

export default CommunicationNotesTable
