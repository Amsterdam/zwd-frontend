import type { SortingOption } from "app/components"

// Only what the API can sort on (ordering_fields in zwd-backend).
export const sortingOptions: SortingOption[] = [
  {
    label: "Aanvraagdatum nieuw-oud",
    sorting: { dataIndex: "request_date", order: "DESCEND" }
  },
  {
    label: "Aanvraagdatum oud-nieuw",
    sorting: { dataIndex: "request_date", order: "ASCEND" }
  },
  {
    label: "Laatst gewijzigd nieuw-oud",
    sorting: { dataIndex: "updated", order: "DESCEND" }
  },
  {
    label: "Laatst gewijzigd oud-nieuw",
    sorting: { dataIndex: "updated", order: "ASCEND" }
  },
  {
    label: "VvE statutaire naam A-Z",
    sorting: { dataIndex: "homeowner_association.name", order: "ASCEND" }
  },
  {
    label: "VvE statutaire naam Z-A",
    sorting: { dataIndex: "homeowner_association.name", order: "DESCEND" }
  },
  { label: "Status A-Z", sorting: { dataIndex: "status", order: "ASCEND" } },
  { label: "Status Z-A", sorting: { dataIndex: "status", order: "DESCEND" } },
  { label: "ID hoog-laag", sorting: { dataIndex: "id", order: "DESCEND" } },
  { label: "ID laag-hoog", sorting: { dataIndex: "id", order: "ASCEND" } },
  {
    label: "Excel ID hoog-laag",
    sorting: { dataIndex: "legacy_id", order: "DESCEND" }
  },
  {
    label: "Excel ID laag-hoog",
    sorting: { dataIndex: "legacy_id", order: "ASCEND" }
  }
]

export default sortingOptions
