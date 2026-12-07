import React, { useId } from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  /** "" for all, otherwise the minimum ("1", "2"). */
  onChangeFilter: (value: string) => void
  label: string
  value: string
}

export const CountSelectFilter: React.FC<Props> = ({
  label,
  value,
  onChangeFilter
}) => {
  // Its own id: the page has more than one.
  const id = useId()

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilter(e.currentTarget.value)
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor={id}>{label}</Label>
      <Select
        id={id}
        className={styles.select}
        onChange={onChange}
        value={value}
      >
        <Select.Option value="">Alle aantallen</Select.Option>
        <Select.Option value="1">Eén of meer</Select.Option>
        <Select.Option value="2">Twee of meer</Select.Option>
      </Select>
    </Field>
  )
}

export default CountSelectFilter
