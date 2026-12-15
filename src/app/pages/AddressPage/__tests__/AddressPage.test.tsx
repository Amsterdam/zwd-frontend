import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { AddressPage } from "../AddressPage"

const hoa = { id: 7, name: "VvE Voorbeeld", number_of_apartments: 2 }
const { useHomeownerAssociation } = vi.hoisted(() => ({
  useHomeownerAssociation: vi.fn()
}))

vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationByBagId: () => [undefined, { isBusy: false }],
  useHomeownerAssociation,
  useHomeownerAssociationSubsidy: () => [[], { isBusy: false }]
}))

// The content of the tabs is tested on its own.
vi.mock("../HoaCases", () => ({ default: () => <p>De zaken</p> }))
vi.mock("../HoaDescription", () => ({ default: () => <p>De gegevens</p> }))
vi.mock("../Apartments/HoaApartments", () => ({
  default: () => <p>De woningen</p>
}))

const renderPage = (search = "") => {
  const router = createMemoryRouter(
    [{ path: "/vve/:hoaId", element: <AddressPage /> }],
    { initialEntries: [{ pathname: "/vve/7", search, state: { from: "/" } }] }
  )
  render(<RouterProvider router={router} />)
  return router
}

describe("AddressPage", () => {
  beforeEach(() => {
    useHomeownerAssociation.mockReturnValue([hoa, { isBusy: false }])
  })

  it("shows the tabs while the HOA loads, with skeletons for the rest", () => {
    useHomeownerAssociation.mockReturnValue([undefined, { isBusy: true }])
    renderPage("?tab=contactpersonen")

    expect(screen.queryByRole("heading", { level: 1 })).toBeNull()
    expect(
      screen.getByRole("link", { name: "Contactpersonen" })
    ).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("status")).toHaveTextContent(
      "De VvE wordt geladen."
    )
  })

  it("shows the name of the HOA as the title and the cases first", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "VvE Voorbeeld" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Zaken" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByText("De zaken")).toBeInTheDocument()
    // No subsidies: no tab for them.
    expect(screen.queryByRole("link", { name: /Subsidies/ })).toBeNull()
  })

  it("goes to the details tab, keeping the breadcrumbs", () => {
    const router = renderPage()

    fireEvent.click(screen.getByRole("link", { name: "VvE-details" }))

    expect(screen.getByText("De gegevens")).toBeInTheDocument()
    expect(screen.queryByText("De zaken")).toBeNull()
    expect(router.state.location.search).toBe("?tab=details")
    expect(router.state.location.state).toEqual({ from: "/" })
  })

  it("shows the apartments in a tab", () => {
    renderPage("?tab=woningen")

    expect(screen.getByRole("link", { name: "Woningen" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByText("De woningen")).toBeInTheDocument()
  })

  it("opens the tab in the URL, or the cases for an unknown one", () => {
    renderPage("?tab=onbekend")
    expect(screen.getByText("De zaken")).toBeInTheDocument()
  })
})
