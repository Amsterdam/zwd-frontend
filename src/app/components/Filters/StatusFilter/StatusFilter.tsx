import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useCaseStatuses } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  value: string[]
}

export const StatusFilter: React.FC<Props> = ({ value, onChangeFilter }) => {
  const { data: caseStatuses } = useCaseStatuses()

  const options: Option[] =
    caseStatuses?.map((name) => ({
      value: String(name),
      label: String(name)
    })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="status">Status</Label>
      <MultiSelectField
        id="status"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer statussen"
      />
    </Field>
  )
}

export default StatusFilter
