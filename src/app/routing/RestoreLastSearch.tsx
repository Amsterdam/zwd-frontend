import { useEffect } from "react"
import { Navigate, useLocation } from "react-router-dom"

type Props = {
  getLastSearch: () => string
  setLastSearch: (search: string) => void
  children: React.ReactNode
}

/**
 * For an overview with its filters in the URL (see createUrlFilters): a link
 * without filters (the menu, a breadcrumb) brings you back to the filters you
 * had in this tab, as in zaken-frontend.
 */
export const RestoreLastSearch: React.FC<Props> = ({
  getLastSearch,
  setLastSearch,
  children
}) => {
  const { search } = useLocation()
  const lastSearch = search === "" ? getLastSearch() : ""

  // A URL you arrived on (a shared link) counts as your last filters too.
  useEffect(() => {
    if (search !== "") setLastSearch(search.slice(1))
  }, [search, setLastSearch])

  return lastSearch !== "" ? (
    <Navigate to={{ search: lastSearch }} replace />
  ) : (
    children
  )
}

export default RestoreLastSearch
