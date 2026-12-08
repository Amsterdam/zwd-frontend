import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { PageHeading } from "../PageHeading"
import { setRoutes, titled } from "app/routing/routeTitles"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const Page = ({ label }: { label: string }) => <PageHeading label={label} />

const routes = [
  {
    path: "/",
    ...titled("Home"),
    children: [
      {
        path: "taken",
        element: <Page label="Takenoverzicht" />,
        ...titled("Takenoverzicht")
      },
      {
        path: "zaken",
        ...titled("Zakenoverzicht"),
        children: [
          { index: true, element: <Page label="Zakenoverzicht" /> },
          {
            path: ":caseId",
            element: <Page label="Zaakdetails" />,
            ...titled("Zaakdetails")
          }
        ]
      }
    ]
  }
]

const renderAt = (entry: string | { pathname: string; state: unknown }) => {
  setRoutes(routes)
  const router = createMemoryRouter(routes, { initialEntries: [entry] })
  render(<RouterProvider router={router} />)
  return router
}

const breadcrumbLinks = () =>
  within(screen.getByRole("navigation"))
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")])

describe("PageHeading", () => {
  it("shows the title as h1", () => {
    renderAt("/zaken")
    expect(
      screen.getByRole("heading", { level: 1, name: "Zakenoverzicht" })
    ).toBeInTheDocument()
  })

  it("has no breadcrumbs on an overview", () => {
    renderAt("/zaken")
    expect(screen.queryByRole("navigation")).toBeNull()
  })

  it("shows the default path on a nested page", () => {
    renderAt("/zaken/12")
    expect(breadcrumbLinks()).toEqual([
      ["Home", "/"],
      ["Zakenoverzicht", "/zaken"],
      ["Zaakdetails", "/zaken/12"]
    ])
  })

  it("shows the page you came from instead of the default path", () => {
    renderAt({ pathname: "/zaken/12", state: { from: "/taken?pagina=2" } })
    expect(breadcrumbLinks()).toEqual([
      ["Home", "/"],
      ["Takenoverzicht", "/taken?pagina=2"],
      ["Zaakdetails", "/zaken/12"]
    ])
  })

  it("navigates client-side via a breadcrumb", () => {
    const router = renderAt("/zaken/12")
    fireEvent.click(screen.getByRole("link", { name: "Zakenoverzicht" }))
    expect(router.state.location.pathname).toBe("/zaken")
  })
})
