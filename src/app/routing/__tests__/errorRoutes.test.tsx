import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { RouteErrorPage } from "app/pages/RouteErrorPage/RouteErrorPage"
import { routes } from "../router"

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ signoutRedirect: vi.fn() })
}))

vi.mock("app/routing/components/CaseTitleUpdater", () => ({
  default: () => null
}))

// jsdom has no matchMedia; the PageHeader uses it for the wide window.
window.matchMedia = (query: string) =>
  ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }) as unknown as MediaQueryList

describe("error routes", () => {
  it("shows the 404 page inside the layout for an unknown path", () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ["/bestaat-niet"]
    })
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "404 – Oeps! We zijn de weg even kwijt."
      })
    ).toBeInTheDocument()
    // Inside the layout: the menu is there.
    expect(document.querySelector(".ams-page__area--menu")).not.toBeNull()

    fireEvent.click(
      screen.getByRole("button", { name: "Terug naar de startpagina" })
    )
    expect(router.state.location.pathname).toBe("/zoeken")
  })

  it("shows the error page instead of an empty page when a page breaks", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const Broken = () => {
      throw new Error("kapot")
    }
    const router = createMemoryRouter([
      { path: "/", element: <Broken />, errorElement: <RouteErrorPage /> }
    ])
    render(<RouterProvider router={router} />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Oeps, iets ging mis!" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Terug naar de startpagina" })
    ).toBeInTheDocument()
  })

  it("uses the RouteErrorPage as error element of the root route", () => {
    expect(routes[0].errorElement).toEqual(<RouteErrorPage />)
  })
})
