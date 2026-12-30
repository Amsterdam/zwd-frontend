import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { AddressPage } from "../AddressPage"

const hoa = { id: 7, name: "VvE Voorbeeld", number_of_apartments: 2 }
const { useHomeownerAssociation, useHomeownerAssociationSubsidy } = vi.hoisted(
  () => ({
    useHomeownerAssociation: vi.fn(),
    useHomeownerAssociationSubsidy: vi.fn()
  })
)

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationByBagId: () => ({ data: undefined, isLoading: false })
}))
vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociation,
  useHomeownerAssociationSubsidy
}))

// The content of the tabs is tested on its own.
vi.mock("../Subsidy/Subsidy", () => ({ default: () => <p>De subsidies</p> }))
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
    useHomeownerAssociationSubsidy.mockReturnValue([[], { isBusy: false }])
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

  it("shows the name of the HOA as the title and the details first", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "VvE Voorbeeld" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "VvE-details" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByText("De gegevens")).toBeInTheDocument()
    // No subsidies: no tab for them.
    expect(screen.queryByRole("link", { name: /Subsidies/ })).toBeNull()
  })

  it("goes to the cases tab, keeping the breadcrumbs", () => {
    const router = renderPage()

    fireEvent.click(screen.getByRole("link", { name: "Zaken" }))

    expect(screen.getByText("De zaken")).toBeInTheDocument()
    expect(screen.queryByText("De gegevens")).toBeNull()
    expect(router.state.location.search).toBe("?tab=zaken")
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

  it("shows no subsidies tab while the subsidies load", () => {
    useHomeownerAssociationSubsidy.mockReturnValue([
      undefined,
      { isBusy: true }
    ])
    renderPage()

    expect(screen.queryByRole("link", { name: /Subsidies/ })).toBeNull()
  })

  it("keeps the subsidies tab in the URL while they load", () => {
    useHomeownerAssociationSubsidy.mockReturnValue([
      undefined,
      { isBusy: true }
    ])
    renderPage("?tab=subsidies")

    expect(screen.getByRole("link", { name: "Subsidies" })).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  it("shows the subsidies tab with their number", () => {
    useHomeownerAssociationSubsidy.mockReturnValue([
      [{ id: 1 }, { id: 2 }],
      { isBusy: false }
    ])
    renderPage()

    expect(
      screen.getByRole("link", { name: "Subsidies (2)" })
    ).toBeInTheDocument()
  })

  it("opens the tab in the URL, or the details for an unknown one", () => {
    renderPage("?tab=onbekend")
    expect(screen.getByText("De gegevens")).toBeInTheDocument()
  })
})
