import { useId } from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

export type Sorting = { dataIndex: string; order: TABLE.SortOrder }

export type SortingOption = { label: string; sorting: Sorting }

const toValue = ({ dataIndex, order }: Sorting) => `${dataIndex}:${order}`

type Props = {
  /** Only what the API can sort on. */
  options: SortingOption[]
  sorting: Sorting
  onChange: (sorting: Sorting) => void
}

/** "Sorteren op" above a table (the API sorts), as in zaken-frontend. */
export const SortingFilter: React.FC<Props> = ({
  options,
  sorting,
  onChange
}) => {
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
          const option = options.find(
            ({ sorting }) => toValue(sorting) === value
          )
          if (option) onChange(option.sorting)
        }}
      >
        {options.map(({ label, sorting }) => (
          <Select.Option key={toValue(sorting)} value={toValue(sorting)}>
            {label}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}

export default SortingFilter
