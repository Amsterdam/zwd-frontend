import React, { useId } from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  label: string
  allLabel: string
  trueLabel: string
  falseLabel: string
  onChangeFilter: (value: string) => void
  value: string
}

export const BooleanStatusFilter: React.FC<Props> = ({
  label,
  allLabel,
  trueLabel,
  falseLabel,
  onChangeFilter,
  value
}) => {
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
        <Select.Option value="">{allLabel}</Select.Option>
        <Select.Option value="true">{trueLabel}</Select.Option>
        <Select.Option value="false">{falseLabel}</Select.Option>
      </Select>
    </Field>
  )
}
