import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useAdvisorsList } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  value: string[]
}

export const AdvisorFilter: React.FC<Props> = ({ value, onChangeFilter }) => {
  const { data: advisors } = useAdvisorsList()

  const options: Option[] =
    advisors?.map((adv) => ({
      value: String(adv.id),
      label: String(adv.name)
    })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="advisor">Adviseurs</Label>
      <MultiSelectField
        id="advisor"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer adviseurs"
      />
    </Field>
  )
}

export default AdvisorFilter
