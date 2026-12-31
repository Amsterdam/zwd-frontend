import { useId } from "react"
import { Field, Label, Row, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

export type Sorting = { dataIndex: string; order: TABLE.SortOrder }

export type SortingOption = { label: string; sorting: Sorting }

const toValue = ({ dataIndex, order }: Sorting) => `${dataIndex}:${order}`

type Props = {
  /** Only what the API can sort on. */
  options: SortingOption[]
  sorting: Sorting
  onChange: (sorting: Sorting) => void
  /**
   * The label beside the list instead of above it: as the action beside a
   * heading, as high as the heading.
   */
  inline?: boolean
}

/** "Sorteren op" above a table (the API sorts), as in zaken-frontend. */
export const SortingFilter: React.FC<Props> = ({
  options,
  sorting,
  onChange,
  inline = false
}) => {
  const id = useId()

  // Beside the list the label is not bold (what inFieldSet does) and as large as
  // the text in the list: it would stand out more than the content of the block.
  const label = (
    <Label
      htmlFor={id}
      inFieldSet={inline}
      className={inline ? styles.inlineLabel : undefined}
    >
      Sorteren op
    </Label>
  )
  const select = (
    <Select
      id={id}
      className={inline ? undefined : styles.select}
      value={toValue(sorting)}
      onChange={(event) => {
        const value = event.currentTarget.value
        const option = options.find(({ sorting }) => toValue(sorting) === value)
        if (option) onChange(option.sorting)
      }}
    >
      {options.map(({ label, sorting }) => (
        <Select.Option key={toValue(sorting)} value={toValue(sorting)}>
          {label}
        </Select.Option>
      ))}
    </Select>
  )

  return inline ? (
    <Row gap="small" alignVertical="center">
      {label}
      {select}
    </Row>
  ) : (
    <Field className={styles.field}>
      {label}
      {select}
    </Field>
  )
}

export default SortingFilter
