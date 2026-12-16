export type PaginationType = {
  page?: number
  pageSize?: number
  collectionSize?: number
  paginationLength?: number
  onPageChange?: (page: number) => void
}

export type ColumnType<T> = {
  header?: React.ReactNode
  dataIndex?: string
  width?: number
  borderLeft?: boolean
  render?: (text: string, record: T) => React.ReactNode
}

export type TableType<T> = {
  numLoadingRows?: number
  loading?: boolean
  columns: ColumnType<T>[]
  data?: T[]
  emptyPlaceholder?: React.ReactNode
  showHeadWhenEmpty?: boolean
  onClickRow?: (record: T, index: number, event: React.MouseEvent) => void
  pagination?: false | PaginationType
  onChange?: (pagination: PaginationType) => void
}
