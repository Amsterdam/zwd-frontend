import type { ReactElement } from "react"
import { DataList } from "@amsterdam/design-system-react"
import styles from "./DataListColumns.module.css"

/** The media query for room for two columns, for useMediaQuery. */
export const TWO_COLUMNS_QUERY = "(min-width: 60rem)"

type Props = {
  /** DataList.Item's, each with a key. */
  items: ReactElement[]
  /** How many of the items are in each column: one number is one list. */
  sizes: number[]
}

/**
 * The details of something in one or more columns, each a Data List. For a
 * narrow window give one size: two lists below each other miss the line between
 * them, and their values are not in line.
 */
export const DataListColumns: React.FC<Props> = ({ items, sizes }) => (
  <div className={styles.columns}>
    {sizes.map((size, index) => {
      const start = sizes.slice(0, index).reduce((sum, n) => sum + n, 0)
      return <DataList key={index}>{items.slice(start, start + size)}</DataList>
    })}
  </div>
)

export default DataListColumns
