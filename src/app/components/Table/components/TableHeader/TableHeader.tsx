import { Table as ADSTable } from "@amsterdam/design-system-react"
import Sorter from "./Sorter"
import { ColumnType, SortingType } from "../../types"
import styles from "./TableHeader.module.css"

type Props<T> = {
  columns: ColumnType<T>[]
  onChangeSorting: (sorting: SortingType) => void
  sorting?: SortingType
}

const TableHeader = <T,>({ columns, onChangeSorting, sorting }: Props<T>) => (
  <ADSTable.Header>
    <ADSTable.Row>
      {columns.map(({ header, width, sorter }, index) => (
        <ADSTable.HeaderCell
          key={index}
          className={styles.tableHeader}
          style={{ width: width ?? "auto" }}
        >
          {sorter ? (
            <Sorter
              header={header}
              sorting={sorting}
              onChangeSorting={onChangeSorting}
              index={index}
            />
          ) : (
            header
          )}
        </ADSTable.HeaderCell>
      ))}
    </ADSTable.Row>
  </ADSTable.Header>
)

export default TableHeader
