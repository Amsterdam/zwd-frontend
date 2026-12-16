import { useLocation, type Location } from "react-router-dom"

/** What a link tells the next page: where you came from (path and search). */
export type LinkState = { from?: string }

/** The state for a link from the current page, for the next page's breadcrumbs. */
export const linkStateFrom = ({
  pathname,
  search
}: Pick<Location, "pathname" | "search">): LinkState => ({
  from: `${pathname}${search}`
})

/**
 * The state for a link or navigation from the current page: the next page's
 * breadcrumbs can then lead back here. Not for the menu: that starts afresh.
 */
export const useLinkState = (): LinkState => linkStateFrom(useLocation())
