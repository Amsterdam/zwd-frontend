import { type MouseEvent } from "react"
import { Pagination } from "@amsterdam/design-system-react"
import { PaginationType } from "../../types"
import styles from "./TablePagination.module.css"

const PAGE_PARAM = "page"

// From zaken-frontend.
const TablePagination: React.FC<PaginationType> = ({
  page = 1,
  pageSize = 10,
  collectionSize = 10,
  onPageChange
}) => {
  const totalPages = Math.ceil(collectionSize / pageSize)

  // The design system shows nothing for one page: no empty space below the
  // table either.
  if (totalPages <= 1) return null

  // The design system renders links; the table changes the page without
  // navigating.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest("a")
    if (!link) return
    event.preventDefault()
    const targetPage = Number(
      new URL(link.href, window.location.href).searchParams.get(PAGE_PARAM)
    )
    if (targetPage > 0) onPageChange?.(targetPage)
  }

  return (
    <div className={styles.pagination} onClick={onClick}>
      <Pagination
        page={page}
        totalPages={totalPages}
        linkTemplate={(targetPage) => `?${PAGE_PARAM}=${targetPage}`}
      />
    </div>
  )
}

export default TablePagination
