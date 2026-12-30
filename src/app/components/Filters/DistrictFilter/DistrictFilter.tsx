import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useDistricts } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  value: string[]
}

export const DistrictFilter: React.FC<Props> = ({ value, onChangeFilter }) => {
  const { data: districts } = useDistricts()

  const options: Option[] =
    districts?.map((name) => ({ value: String(name), label: String(name) })) ||
    []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="stadsdeel">Stadsdeel</Label>
      <MultiSelectField
        id="stadsdeel"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer stadsdelen"
      />
    </Field>
  )
}

export default DistrictFilter
