import React from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: number) => void
  label: string
  value: number
}

export const CountSelectFilter: React.FC<Props> = ({
  label,
  value,
  onChangeFilter
}) => {
  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilter(Number(e.currentTarget.value))
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor="count">{label}</Label>
      <Select
        id="count"
        className={styles.select}
        onChange={onChange}
        value={value}
      >
        <Select.Option key="Nul" value={0}>
          Alle aantallen
        </Select.Option>
        <Select.Option key="Eén of meer" value={1}>
          Eén of meer
        </Select.Option>
        <Select.Option key="Twee of meer" value={2}>
          Twee of meer
        </Select.Option>
      </Select>
    </Field>
  )
}

export default CountSelectFilter
