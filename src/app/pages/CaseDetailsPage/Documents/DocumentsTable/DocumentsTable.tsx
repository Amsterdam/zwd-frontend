import { useParams } from "react-router-dom"
import { useMemo } from "react"
import { Column, Row } from "@amsterdam/design-system-react"
import { ColumnType, SortingFilter, Table } from "app/components"
import { useURLState } from "app/hooks"
import { useCaseDocuments } from "app/state/rest"
import { formatDate } from "app/utils"
import DoucumentsActions from "./DocumentActions"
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
    render: (_, record) => <DoucumentsActions record={record} />
  }
]

const DocumentsTable: React.FC = () => {
  const { caseId } = useParams()
  const [documents, { isBusy }] = useCaseDocuments(Number(caseId))
  // In the URL, like the order of the overviews ("sorteer").
  const [sort, setSort] = useURLState("sorteer", "")
  const sorting = parseSorting(sort)

  const sortedDocuments = useMemo(
    () => sortDocuments(documents ?? [], parseSorting(sort)),
    [documents, sort]
  )

  return (
    <Column gap="small">
      {/* A setting of the table, not an action: above it, under the action
      beside the tabs. With one document there is nothing to sort. */}
      {sortedDocuments.length > 1 && (
        <Row align="end">
          <SortingFilter
            inline
            options={sortingOptions}
            sorting={sorting}
            onChange={(sorting) => setSort(serializeSorting(sorting))}
          />
        </Row>
      )}
      <Table
        data={sortedDocuments}
        columns={columns}
        emptyPlaceholder="Geen documenten gevonden"
        loading={isBusy}
      />
    </Column>
  )
}

export default DocumentsTable
