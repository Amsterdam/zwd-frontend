import { useParams } from "react-router"
import { useMemo } from "react"
import { Column } from "@amsterdam/design-system-react"
import { ColumnType, SortingFilter, Table } from "@/components"
import { useURLState } from "@/hooks"
import { useCaseDocuments } from "@/api/hooks"
import { formatDate } from "@/utils"
import DoucumentsActions from "./DocumentActions"
import styles from "../../CaseDetailsPage.module.css"
import {
  parseSorting,
  serializeSorting,
  sortDocuments,
  sortingOptions
} from "./sortDocuments"

// Sorting is done with "Sorteren op" above the table.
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
    render: (_, record) => (
      // The key: see the columns of the communication notes.
      <DoucumentsActions key={record.id} record={record} />
    )
  }
]

const DocumentsTable: React.FC = () => {
  const { caseId } = useParams()
  const { data: documents, isLoading } = useCaseDocuments(Number(caseId))
  // In the URL, like the order of the overviews ("sorteer").
  const [sort, setSort] = useURLState("sorteer", "")
  const sorting = parseSorting(sort)

  const sortedDocuments = useMemo(
    () => sortDocuments(documents ?? [], parseSorting(sort)),
    [documents, sort]
  )

  return (
    <Column gap="small">
      {/* A setting of the table, not an action: on the left, right above it.
      With one document there is nothing to sort. */}
      {sortedDocuments.length > 1 && (
        <div className={styles.documentsSorting}>
          <SortingFilter
            inline
            options={sortingOptions}
            sorting={sorting}
            onChange={(sorting) => setSort(serializeSorting(sorting))}
          />
        </div>
      )}
      <Table
        data={sortedDocuments}
        columns={columns}
        emptyPlaceholder="Geen documenten gevonden"
        loading={isLoading}
      />
    </Column>
  )
}

export default DocumentsTable
