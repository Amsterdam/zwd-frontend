import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useNeighborhoods } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (values: string[]) => void
  value: string[]
}

export const NeighborhoodFilter: React.FC<Props> = ({
  value,
  onChangeFilter
}) => {
  const { data: neighborhoods } = useNeighborhoods()

  const options: Option[] =
    neighborhoods?.map((name) => ({
      value: String(name),
      label: String(name)
    })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="buurten">Buurten</Label>
      <MultiSelectField
        id="buurten"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer buurten"
      />
    </Field>
  )
}

export default NeighborhoodFilter
