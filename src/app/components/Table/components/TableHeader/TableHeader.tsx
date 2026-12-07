import { Table as ADSTable } from "@amsterdam/design-system-react"
import { ColumnType } from "../../types"
import styles from "./TableHeader.module.css"

type Props<T> = {
  columns: ColumnType<T>[]
}

// No sorting here: a page sorts with "Sorteren op" or in a fixed order.
const TableHeader = <T,>({ columns }: Props<T>) => (
  <ADSTable.Header>
    <ADSTable.Row>
      {columns.map(({ header, width }, index) => (
        <ADSTable.HeaderCell
          key={index}
          className={styles.tableHeader}
          style={{ width: width ?? "auto" }}
        >
          {header}
        </ADSTable.HeaderCell>
      ))}
    </ADSTable.Row>
  </ADSTable.Header>
)

export default TableHeader
