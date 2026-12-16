import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { RouterLink } from "./RouterLink"
import { PageHeading } from "app/components/PageHeading/PageHeading"
import { setRoutes, titled } from "app/routing/routeTitles"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const CaseDetails = () => (
  <>
    <PageHeading label="Zaakdetails" />
    <RouterLink to="/vve/7">VvE Voorbeeld</RouterLink>
  </>
)

const routes = [
  {
    path: "/",
    ...titled("Home"),
    children: [
      { path: "taken", ...titled("Takenoverzicht") },
      {
        path: "zaken",
        ...titled("Zakenoverzicht"),
        children: [
          {
            path: ":caseId",
            element: <CaseDetails />,
            ...titled("Zaakdetails")
          }
        ]
      },
      {
        path: "vve",
        ...titled("VvE-overzicht"),
        children: [
          {
            path: ":hoaId",
            element: <PageHeading label="VvE-details" />,
            ...titled("VvE-details")
          }
        ]
      }
    ]
  }
]

describe("RouterLink", () => {
  it("takes the current page along for the breadcrumbs (Taken → Zaak → VvE)", () => {
    setRoutes(routes)
    const router = createMemoryRouter(routes, {
      initialEntries: [
        {
          pathname: "/zaken/12",
          search: "?tab=taken",
          state: { from: "/taken" }
        }
      ]
    })
    render(<RouterProvider router={router} />)

    fireEvent.click(screen.getByRole("link", { name: "VvE Voorbeeld" }))

    expect(router.state.location.pathname).toBe("/vve/7")
    const links = within(screen.getByRole("navigation"))
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")])
    expect(links).toEqual([
      ["Home", "/"],
      ["Zaakdetails", "/zaken/12?tab=taken"],
      ["VvE-details", "/vve/7"]
    ])
  })
})
