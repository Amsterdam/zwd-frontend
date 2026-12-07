import { useId } from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "app/components/Filters/filters.module.css"
import type { CasesFilters } from "./useCasesFilters"

type Sorting = CasesFilters["sorting"]

// Only what the API can sort on (ordering_fields in zwd-backend).
export const sortingOptions: { label: string; sorting: Sorting }[] = [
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

const toValue = ({ dataIndex, order }: Sorting) => `${dataIndex}:${order}`

type Props = {
  sorting: Sorting
  onChange: (sorting: Sorting) => void
}

/** The order of the cases overview (the API sorts), as in zaken-frontend. */
export const CasesSorting: React.FC<Props> = ({ sorting, onChange }) => {
  const id = useId()

  return (
    <Field className={styles.field}>
      <Label htmlFor={id}>Sorteren op</Label>
      <Select
        id={id}
        className={styles.select}
        value={toValue(sorting)}
        onChange={(event) => {
          const value = event.currentTarget.value
          const option = sortingOptions.find(
            ({ sorting }) => toValue(sorting) === value
          )
          if (option) onChange(option.sorting)
        }}
      >
        {sortingOptions.map(({ label, sorting }) => (
          <Select.Option key={toValue(sorting)} value={toValue(sorting)}>
            {label}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}

export default CasesSorting
