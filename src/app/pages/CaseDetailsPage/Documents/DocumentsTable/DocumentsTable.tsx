import { useParams } from "react-router-dom"
import { useMemo } from "react"
import { ColumnType, Table } from "app/components"
import { useCaseDocuments } from "app/state/rest"
import { formatDate } from "app/utils"
import DoucumentsActions from "./DocumentActions"

const columns: ColumnType<components["schemas"]["CaseDocument"]>[] = [
  {
    header: "Naam",
    dataIndex: "name"
  },
  {
    header: "Aangemaakt op",
    dataIndex: "created",
    render: (text) => formatDate(text, true)
  },
  {
    header: "",
    dataIndex: "id",
    width: 80,
    render: (_, record) => <DoucumentsActions record={record} />
  }
]

const DocumentsTable: React.FC = () => {
  const { caseId } = useParams()
  const [documents, { isBusy }] = useCaseDocuments(Number(caseId))

  // A fixed order: the newest first.
  const sortedDocuments = useMemo(
    () =>
      [...(documents ?? [])].sort(
        (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()
      ),
    [documents]
  )

  return (
    <Table
      data={sortedDocuments}
      columns={columns}
      emptyPlaceholder="Geen documenten gevonden"
      loading={isBusy}
    />
  )
}

export default DocumentsTable
