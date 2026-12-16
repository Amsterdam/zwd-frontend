import React from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import styles from "../filters.module.css"

type Props = {
  onChangePageSize: (value: string) => void
  value?: number
}

export const PAGE_SIZES = [10, 25, 100, 1000]

export const PageSizeFilter: React.FC<Props> = ({
  value,
  onChangePageSize
}) => {
  const onPageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangePageSize(e.currentTarget.value)
  }

  return (
    <Field className={styles.field}>
      <Label htmlFor="pageSize">Resultaten per pagina</Label>
      <Select
        id="pageSize"
        className={styles.select}
        onChange={onPageSizeChange}
        value={value}
      >
        {PAGE_SIZES.map((size) => (
          <Select.Option key={size} value={size}>
            {size}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}

export default PageSizeFilter
