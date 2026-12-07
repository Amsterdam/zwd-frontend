import type { MouseEvent } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Breadcrumb } from "@amsterdam/design-system-react"
import { getTitledRoutes } from "app/routing/routeTitles"
import type { LinkState } from "app/routing/linkState"

type Item = { title: string; href: string }

/**
 * The path to the current page (from zaken-frontend). By default from the
 * routes: "Home / Zakenoverzicht / Zaakdetails". When you came from another
 * page by clicking a row (the tasks overview, a VvE), that page takes the
 * place of the pages in between: "Home / Takenoverzicht / Zaakdetails".
 * Only shown on nested pages: an overview has no breadcrumbs.
 */
export const Breadcrumbs: React.FC = () => {
  const navigate = useNavigate()
  const { pathname, state } = useLocation()
  const path = getTitledRoutes(pathname)

  // The page you came from, when it is not already on the default path.
  const from = (state as LinkState | null)?.from
  const fromRoutes = from ? getTitledRoutes(from.split("?")[0]) : []
  const fromPage = fromRoutes[fromRoutes.length - 1]
  const isOnDefaultPath = path.some(({ route }) => route === fromPage?.route)
  const items: Item[] =
    from && fromPage && !isOnDefaultPath && path.length > 0
      ? [path[0], { title: fromPage.title, href: from }, path[path.length - 1]]
      : path

  if (items.length <= 2) return null

  const navigateTo = (href: string) => (event: MouseEvent) => {
    event.preventDefault()
    void navigate(href)
  }

  return (
    <Breadcrumb>
      {items.map(({ title, href }) => (
        <Breadcrumb.Link key={href} href={href} onClick={navigateTo(href)}>
          {title}
        </Breadcrumb.Link>
      ))}
    </Breadcrumb>
  )
}

export default Breadcrumbs
