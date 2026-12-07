import React from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string) => void
  value: string
}

export const AdviceTypeFilter: React.FC<Props> = ({
  value,
  onChangeFilter
}) => {
  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilter(e.currentTarget.value)
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor="adviceType">Adviestype</Label>
      <Select
        id="adviceType"
        className={styles.select}
        onChange={onChange}
        value={value}
      >
        <Select.Option key="" value="">
          Alle adviestypes
        </Select.Option>
        <Select.Option key="Energieadvies" value="Energieadvies">
          Energieadvies
        </Select.Option>
        <Select.Option
          key="Haalbaarheidsonderzoek"
          value="Haalbaarheidsonderzoek"
        >
          Haalbaarheidsonderzoek
        </Select.Option>
        <Select.Option key="Energieadvies (OUD)" value="Energieadvies (OUD)">
          Energieadvies (OUD)
        </Select.Option>
        <Select.Option key="Zon-Advies (OUD)" value="Zon-Advies (OUD)">
          Zon-Advies (OUD)
        </Select.Option>
      </Select>
    </Field>
  )
}

export default AdviceTypeFilter
