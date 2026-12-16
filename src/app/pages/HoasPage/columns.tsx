import type { ColumnType } from "app/components"
import { LinkButton } from "app/components"

type DataType = components["schemas"]["HomeownerAssociation"]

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
    header: "",
    dataIndex: "id",
    width: 110,
    render: (hoaId) => (
      <LinkButton label="VvE-details" to={`/vve/${hoaId}`} onClick={() => {}} />
    )
  }
]

export default getColumns
