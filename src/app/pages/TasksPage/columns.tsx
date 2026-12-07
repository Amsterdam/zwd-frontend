import { ColumnType, LinkButton } from "app/components"
import { formatDate } from "app/utils"

type DataType = components["schemas"]["CaseUserTaskList"]

export const DEFAULT_COLUMNS = [
  "case.prefixed_dossier_id",
  "case.homeowner_association.name",
  "name",
  "created"
]

// Sorting is done with "Sorteren op" above the table (the API sorts).
export const getColumns = (): ColumnType<DataType>[] => [
  {
    header: "ID",
    dataIndex: "case.prefixed_dossier_id"
  },
  {
    header: "VvE statutaire naam",
    dataIndex: "case.homeowner_association.name"
  },
  {
    header: "VvE grootte",
    dataIndex: "case.homeowner_association.number_of_apartments"
  },
  {
    header: "Stadsdeel",
    dataIndex: "case.homeowner_association.district"
  },
  {
    header: "Buurt",
    dataIndex: "case.homeowner_association.neighborhood"
  },
  {
    header: "Aanvraagtype",
    dataIndex: "case.application_type",
    render: (text) => text || "–"
  },
  {
    header: "Adviestype",
    dataIndex: "case.advice_type",
    render: (text) => text || "–"
  },
  {
    header: "Adviseur",
    dataIndex: "case.advisor",
    render: (text) => text || "–"
  },
  {
    header: "Open taak",
    dataIndex: "name"
  },
  {
    header: "Aangemaakt",
    dataIndex: "created",
    width: 130,
    render: (text) => formatDate(text, true)
  },
  {
    header: "",
    dataIndex: "case.id",
    width: 110,
    render: (caseId) => (
      <LinkButton
        label="Zaakdetails"
        to={`/zaken/${caseId}`}
        onClick={() => {}}
      />
    )
  }
]

export default getColumns
