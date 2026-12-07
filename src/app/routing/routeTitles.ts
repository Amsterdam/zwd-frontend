import { matchRoutes, type RouteObject } from "react-router-dom"

/**
 * What a route says about itself: its title is its name in the breadcrumbs;
 * the routes above it are the path to it (from zaken-frontend).
 */
export type RouteHandle = {
  title: string
}

/**
 * The routes, handed over by router.tsx. This file does not import them: the
 * pages import PageHeading, which uses these titles, and router.tsx imports
 * the pages. That circle would make Vite reload the whole page on every
 * change to a page, instead of only replacing the page (HMR).
 */
let routes: RouteObject[] = []

export const setRoutes = (value: RouteObject[]) => {
  routes = value
}

export const titled = (title: string): { handle: RouteHandle } => ({
  handle: { title }
})

const titleOf = (handle: unknown) => (handle as RouteHandle | undefined)?.title

/**
 * The routes on the way to a path that have a title, from the start page down
 * to the page itself: the path of the breadcrumbs.
 */
export const getTitledRoutes = (pathname: string) =>
  (matchRoutes(routes, pathname) ?? []).flatMap(({ route, pathname }) => {
    const title = titleOf(route.handle)
    return title === undefined ? [] : [{ route, title, href: pathname }]
  })
