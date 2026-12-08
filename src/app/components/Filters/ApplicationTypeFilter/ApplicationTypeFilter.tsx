import React from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string) => void
  value: string
}

export const ApplicationTypeFilter: React.FC<Props> = ({
  value,
  onChangeFilter
}) => {
  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilter(e.currentTarget.value)
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor="applicationType">Aanvraagtype</Label>
      <Select
        id="applicationType"
        className={styles.select}
        onChange={onChange}
        value={value}
      >
        <Select.Option key="" value="">
          Alle aanvraagtypes
        </Select.Option>
        <Select.Option key="Activatieteam" value="Activatieteam">
          Activatieteam
        </Select.Option>
        <Select.Option key="Advies" value="Advies">
          Advies
        </Select.Option>
        <Select.Option key="Cursus" value="Cursus">
          Cursus
        </Select.Option>
      </Select>
    </Field>
  )
}

export default ApplicationTypeFilter
