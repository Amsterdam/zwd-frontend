import type { ColumnType } from "app/components"
import { LinkButton } from "app/components"
import { formatDate } from "app/utils"

type DataType = components["schemas"]["CaseList"]

export const DEFAULT_COLUMNS = [
  "prefixed_dossier_id",
  "legacy_id",
  "homeowner_association.name",
  "status",
  "request_date",
  "updated"
]

// Sorting is done with "Sorteren op" above the table (the API sorts).
const getColumns = (): ColumnType<DataType>[] => [
  {
    header: "ID",
    dataIndex: "prefixed_dossier_id"
  },
  {
    header: "Excel ID",
    dataIndex: "legacy_id"
  },
  {
    header: "VvE statutaire naam",
    dataIndex: "homeowner_association.name"
  },
  {
    header: "VvE grootte",
    dataIndex: "homeowner_association.number_of_apartments"
  },
  {
    header: "Stadsdeel",
    dataIndex: "homeowner_association.district"
  },
  {
    header: "Buurt",
    dataIndex: "homeowner_association.neighborhood"
  },
  {
    header: "Aanvraagtype",
    dataIndex: "application_type",
    render: (text) => text || "–"
  },
  {
    header: "Adviestype",
    dataIndex: "advice_type",
    render: (text) => text || "–"
  },
  {
    header: "Adviseur",
    dataIndex: "advisor",
    render: (text) => text || "–"
  },
  {
    header: "Status",
    dataIndex: "status"
  },
  {
    header: "Aanvraagdatum",
    dataIndex: "request_date",
    render: (text) => formatDate(text)
  },
  {
    header: "Einddatum",
    dataIndex: "end_date",
    render: (text) => (text ? formatDate(text) : "–")
  },
  {
    header: "Laatst gewijzigd",
    dataIndex: "updated",
    render: (text) => formatDate(text)
  },
  {
    header: "",
    dataIndex: "id",
    width: 110,
    render: (id) => (
      <LinkButton label="Zaakdetails" to={`/zaken/${id}`} onClick={() => {}} />
    )
  }
]

export default getColumns
