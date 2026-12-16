import React, { useMemo, useRef } from "react"
import { Skeleton, Table as ADSTable } from "@amsterdam/design-system-react"
import TableHeader from "./components/TableHeader/TableHeader"
import TablePagination from "./components/TablePagination/TablePagination"
import devWarning from "app/utils/devWarning"
import usePagination, { DEFAULT_PAGE_SIZE } from "./hooks/usePagination"
import useHorizontalScroll from "./hooks/useHorizontalScroll"
import { TableType } from "./types"
import { getValueByPath } from "app/utils/getValueByPath"
import styles from "./Table.module.css"

export const Table = <R extends object = object>(props: TableType<R>) => {
  const {
    columns,
    loading = false,
    numLoadingRows = 5,
    showHeadWhenEmpty = true,
    emptyPlaceholder = "",
    onClickRow,
    data = [],
    pagination,
    onChange
  } = props

  const isEmpty = (data?.length ?? 0) === 0

  // The order is the order of `data`: a page sorts it itself.
  const sortedData = data

  // ========================== Pagination ==========================
  const onPaginationTrigger = (page: number) => {
    onChange?.({
      page,
      pageSize: mergedPagination.pageSize,
      collectionSize: mergedPagination.collectionSize
    })
  }

  // Set warning if pagination prop page is given but not higher than 0.
  devWarning(
    pagination !== false &&
      pagination?.page !== undefined &&
      typeof pagination.page == "number" &&
      !(pagination.page > 0),
    "Table",
    "`page` of `pagination` must be greater than 0."
  )

  const [mergedPagination] = usePagination(
    sortedData.length,
    pagination,
    onPaginationTrigger
  )

  // Get paged data...
  const pageData = useMemo<R[]>(() => {
    if (pagination === false || !mergedPagination.pageSize) {
      return sortedData
    }

    const {
      page = 1,
      collectionSize,
      pageSize = DEFAULT_PAGE_SIZE
    } = mergedPagination

    // Dynamic table data
    if (sortedData.length < collectionSize!) {
      if (sortedData.length > pageSize) {
        devWarning(
          true,
          "Table",
          "`data` length is less than `pagination.collectionSize` but larger than `pagination.pageSize`. Please make sure your config is correct."
        )
        return sortedData.slice((page - 1) * pageSize, page * pageSize)
      }
      return sortedData
    }

    return sortedData.slice((page - 1) * pageSize, page * pageSize)
  }, [pagination, sortedData, mergedPagination])

  // ============================ Scroll ============================
  // With many columns the table scrolls sideways: a shadow shows on which
  // side there is more, and the first column stays in view.
  const scrollRef = useRef<HTMLDivElement>(null)
  const { hasMoreStart, hasMoreEnd } = useHorizontalScroll(scrollRef)

  // ============================ Render ============================
  // A clickable row is reachable with the keyboard through a link in it
  // (e.g. "Zaakdetails"); its click reaches the row.
  return (
    <div className={styles.wrap} data-testid="table">
      <div
        ref={scrollRef}
        className={styles.scroll}
        data-more-start={hasMoreStart || undefined}
        data-more-end={hasMoreEnd || undefined}
      >
        <ADSTable className={styles.table}>
          {(showHeadWhenEmpty || !isEmpty) && <TableHeader columns={columns} />}
          <ADSTable.Body>
            {!loading &&
              pageData?.map((rowData, index) => (
                <ADSTable.Row
                  key={index}
                  onClick={(event: React.MouseEvent) =>
                    onClickRow?.(rowData, index, event)
                  }
                  className={
                    onClickRow !== undefined ? styles.rowClickable : undefined
                  }
                >
                  {columns.map((column, index) => {
                    const text: string = column.dataIndex
                      ? (getValueByPath(rowData, column.dataIndex) as string)
                      : ""
                    const node = column.render
                      ? column.render(text, rowData)
                      : text
                    return (
                      <ADSTable.Cell
                        key={index}
                        className={
                          column.borderLeft ? styles.borderLeft : undefined
                        }
                        data-testid="table-cell"
                      >
                        {node}
                      </ADSTable.Cell>
                    )
                  })}
                </ADSTable.Row>
              ))}
            {loading &&
              Array.from({ length: numLoadingRows }, (_, rowIndex) => (
                <ADSTable.Row key={rowIndex}>
                  {columns.map((_, index) => (
                    <ADSTable.Cell data-testid="table-cell" key={index}>
                      <Skeleton>
                        <Skeleton.Paragraph lines={1} />
                      </Skeleton>
                    </ADSTable.Cell>
                  ))}
                </ADSTable.Row>
              ))}
            {!loading && isEmpty && (
              <ADSTable.Row>
                <ADSTable.Cell
                  className={styles.emptyPlaceholder}
                  colSpan={columns.length}
                >
                  {emptyPlaceholder}
                </ADSTable.Cell>
              </ADSTable.Row>
            )}
          </ADSTable.Body>
        </ADSTable>
      </div>
      {pagination !== false && !isEmpty && (
        <TablePagination {...mergedPagination} />
      )}
    </div>
  )
}

export default Table
