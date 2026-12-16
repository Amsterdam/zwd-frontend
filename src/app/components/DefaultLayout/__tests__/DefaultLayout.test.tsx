import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import DefaultLayout from "../DefaultLayout"

const signoutRedirect = vi.fn()

// jsdom has no matchMedia; the PageHeader uses it for the wide window.
window.matchMedia = (query: string) =>
  ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }) as unknown as MediaQueryList

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ signoutRedirect })
}))

vi.mock("app/hooks", () => ({
  useRedirectFromState: () => undefined
}))

vi.mock("app/routing/components/CaseTitleUpdater", () => ({
  default: () => null
}))

const renderLayout = (path = "/zaken") => {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <DefaultLayout />,
        children: [
          { path: "zaken", element: <p>Zakenpagina</p> },
          { path: "taken", element: <p>Takenpagina</p> }
        ]
      }
    ],
    { initialEntries: [path] }
  )
  render(<RouterProvider router={router} />)
  return router
}

describe("DefaultLayout", () => {
  beforeEach(() => signoutRedirect.mockClear())

  it("renders the page inside the main area", () => {
    renderLayout()
    expect(screen.getByRole("main")).toHaveTextContent("Zakenpagina")
  })

  it("renders the menu items and sign out in the side menu", () => {
    renderLayout()
    const sideMenu = document.querySelector(".ams-page__area--menu")
    expect(sideMenu).not.toBeNull()
    const menu = within(sideMenu as HTMLElement)
    for (const label of [
      "Zoeken",
      "Taken",
      "Zaken",
      "VvE's",
      "Import",
      "BPMN",
      "Uitloggen"
    ]) {
      expect(menu.getByRole("link", { name: label })).toBeInTheDocument()
    }
  })

  it("shows Taken above Zaken", () => {
    renderLayout()
    const sideMenu = document.querySelector(
      ".ams-page__area--menu"
    ) as HTMLElement
    const labels = within(sideMenu)
      .getAllByRole("link")
      .map((link) => link.textContent)
    expect(labels.indexOf("Taken")).toBeLessThan(labels.indexOf("Zaken"))
  })

  it("navigates client-side via a menu item", () => {
    const router = renderLayout()
    const sideMenu = document.querySelector(
      ".ams-page__area--menu"
    ) as HTMLElement
    fireEvent.click(within(sideMenu).getByRole("link", { name: "Taken" }))
    expect(router.state.location.pathname).toBe("/taken")
    expect(screen.getByRole("main")).toHaveTextContent("Takenpagina")
  })

  it("signs out via the menu", () => {
    renderLayout()
    const sideMenu = document.querySelector(
      ".ams-page__area--menu"
    ) as HTMLElement
    fireEvent.click(within(sideMenu).getByRole("link", { name: "Uitloggen" }))
    expect(signoutRedirect).toHaveBeenCalled()
  })
})
