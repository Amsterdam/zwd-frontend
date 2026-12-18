import type { ColumnType } from "app/components"
import { FaseBadge, LinkButton, TagList } from "app/components"

type DataType = components["schemas"]["HomeownerAssociation"]

export const DEFAULT_COLUMNS = [
  "name",
  "number_of_apartments",
  "district",
  "neighborhood",
  "course_participant_count",
  "letter_count",
  "advice_cases_count",
  "activationteam_cases_count"
]

// Sorting is done with "Sorteren op" above the table (the API sorts).
const getColumns = (): ColumnType<DataType>[] => [
  {
    header: "Statutaire naam",
    dataIndex: "name"
  },
  {
    header: "Appartementen",
    dataIndex: "number_of_apartments"
  },
  {
    header: "Stadsdeel",
    dataIndex: "district"
  },
  {
    header: "Buurt",
    dataIndex: "neighborhood"
  },
  {
    header: "Cursisten",
    dataIndex: "course_participant_count"
  },
  {
    header: "Brieven",
    dataIndex: "letter_count"
  },
  {
    header: "Advies",
    dataIndex: "advice_cases_count"
  },
  {
    header: "Activatieteam",
    dataIndex: "activationteam_cases_count"
  },
  {
    header: "Fase",
    dataIndex: "fase",
    render: (_, { fase }) => (fase ? <FaseBadge fase={fase} /> : "-")
  },
  {
    header: "Tags",
    dataIndex: "tags",
    render: (_, { tags }) => (tags?.length ? <TagList tags={tags} /> : "-")
  },
  {
    header: "",
    dataIndex: "id",
    width: 110,
    render: (hoaId) => (
      <LinkButton label="VvE-details" to={`/vve/${hoaId}`} onClick={() => {}} />
    )
  }
]

export default getColumns
