import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useFases } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  /** The ids of the chosen fases. */
  value: string[]
}

export const FaseFilter: React.FC<Props> = ({ value, onChangeFilter }) => {
  const { data: fases } = useFases()

  const options: Option[] =
    fases?.map(({ id, name }) => ({ value: String(id), label: name })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="fase">Fases</Label>
      <MultiSelectField
        id="fase"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer fases"
      />
    </Field>
  )
}

export default FaseFilter
