import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useCaseCloseReasons } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  value: string[]
}

export const CaseCloseReasonFilter: React.FC<Props> = ({
  onChangeFilter,
  value
}) => {
  const { data: reasons } = useCaseCloseReasons()

  const options: Option[] =
    reasons?.map((reason) => ({
      value: String(reason.id),
      label: reason.name
    })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="caseCloseReason">Afsluitreden</Label>
      <MultiSelectField
        id="caseCloseReason"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer redenen"
      />
    </Field>
  )
}

export default CaseCloseReasonFilter
