import type { SortingOption } from "app/components"

// Only what the API can sort on (ordering_fields in zwd-backend).
export const sortingOptions: SortingOption[] = [
  {
    label: "Aangemaakt nieuw-oud",
    sorting: { dataIndex: "created", order: "DESCEND" }
  },
  {
    label: "Aangemaakt oud-nieuw",
    sorting: { dataIndex: "created", order: "ASCEND" }
  },
  { label: "Open taak A-Z", sorting: { dataIndex: "name", order: "ASCEND" } },
  { label: "Open taak Z-A", sorting: { dataIndex: "name", order: "DESCEND" } },
  {
    label: "VvE statutaire naam A-Z",
    sorting: { dataIndex: "case.homeowner_association.name", order: "ASCEND" }
  },
  {
    label: "VvE statutaire naam Z-A",
    sorting: { dataIndex: "case.homeowner_association.name", order: "DESCEND" }
  }
]

export default sortingOptions
