import { Row } from "@amsterdam/design-system-react"
import { ColumnType, DateTime } from "app/components"
import DeleteCommunicationNote from "../actions/DeleteCommunicationNote"
import UpdateCommunicationNote from "../actions/UpdateCommunicationNote"
import { formatTextWithLineBreaks } from "app/utils/text.tsx"

type CommunicationNote =
  components["schemas"]["HomeownerAssociationCommunicationNote"]

export const createColumns = (
  hoaId: number
): ColumnType<CommunicationNote>[] => [
  {
    header: "Datum",
    dataIndex: "date",
    render: (text) => <DateTime text={text} />
  },
  {
    header: "Naam",
    dataIndex: "author_name"
  },
  {
    header: "Notitie",
    dataIndex: "note",
    render: (text) => formatTextWithLineBreaks(text)
  },
  {
    header: "",
    dataIndex: "id",
    width: 80,
    render: (_, record) => (
      // The key: the table reuses a row for the note that takes its place, and
      // then an open dialog would show that note.
      <Row key={record.id} gap="small">
        <UpdateCommunicationNote hoaId={hoaId} communicationNote={record} />
        <DeleteCommunicationNote hoaId={hoaId} communicationNote={record} />
      </Row>
    )
  }
]
