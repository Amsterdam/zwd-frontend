import React from "react"
import { Field, Label } from "@amsterdam/design-system-react"
import { useTags } from "app/api/hooks"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string[]) => void
  /** The ids of the chosen tags. */
  value: string[]
}

export const TagFilter: React.FC<Props> = ({ value, onChangeFilter }) => {
  const { data: tags } = useTags()

  const options: Option[] =
    tags?.map(({ id, name }) => ({ value: String(id), label: name })) || []

  return (
    <Field className={styles.multiSelect}>
      <Label htmlFor="tag">Tags</Label>
      <MultiSelectField
        id="tag"
        onChange={onChangeFilter}
        value={value}
        options={options}
        placeholder="Selecteer tags"
      />
    </Field>
  )
}

export default TagFilter
