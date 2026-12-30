import React, { useId } from "react"
import { DateInput, Field, Label } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  label: string
  onChangeFilter: (value: string) => void
  value?: string
}

export const DateFilter: React.FC<Props> = ({
  onChangeFilter,
  label,
  value
}) => {
  const id = useId()

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChangeFilter(e.currentTarget.value)
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor={id}>{label}</Label>
      <DateInput id={id} onChange={onChange} value={value} />
    </Field>
  )
}

export default DateFilter
