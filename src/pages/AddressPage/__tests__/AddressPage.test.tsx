import { beforeEach, describe, it, expect, vi } from "vitest"
import { cleanup, render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { AddressPage } from "../AddressPage"

const hoa = { id: 7, name: "VvE Voorbeeld", number_of_apartments: 2 }
const { useHomeownerAssociation, useHomeownerAssociationSubsidy } = vi.hoisted(
  () => ({
    useHomeownerAssociation: vi.fn(),
    useHomeownerAssociationSubsidy: vi.fn()
  })
)

vi.mock("@/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationByBagId: () => ({ data: undefined, isLoading: false }),
  useHomeownerAssociation,
  useHomeownerAssociationSubsidy
}))

// The content of the tabs is tested on its own.
vi.mock("../Subsidy/Subsidy", () => ({ default: () => <p>De subsidies</p> }))
vi.mock("../HoaCases", () => ({ default: () => <p>De zaken</p> }))
vi.mock("../HoaDescription", () => ({ default: () => <p>De gegevens</p> }))
vi.mock("@/components/MapView/MapView", () => ({
  default: () => <p>De kaart</p>
}))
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
    useHomeownerAssociation.mockReturnValue({ data: hoa, isLoading: false })
    useHomeownerAssociationSubsidy.mockReturnValue({
      data: [],
      isLoading: false
    })
  })

  it("shows the tabs while the HOA loads, with skeletons for the rest", () => {
    useHomeownerAssociation.mockReturnValue({
      data: undefined,
      isLoading: true
    })
    renderPage("?tab=contactpersonen")

    expect(screen.queryByRole("heading", { level: 1 })).toBeNull()
    expect(
      screen.getByRole("link", { name: "Contactpersonen" })
    ).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("status")).toHaveTextContent(
      "De VvE wordt geladen."
    )
  })

  it("shows the name of the HOA as the title, with its details and its cases", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "VvE Voorbeeld" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { level: 2, name: "VvE-details" })
    ).toBeInTheDocument()
    expect(screen.getByText("De gegevens")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Zaken" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByText("De zaken")).toBeInTheDocument()
    // No subsidies: no tab for them.
    expect(screen.queryByRole("link", { name: /Subsidies/ })).toBeNull()
  })

  it("goes to another tab, keeping the details and the breadcrumbs", () => {
    const router = renderPage()

    fireEvent.click(screen.getByRole("link", { name: "Woningen" }))

    expect(screen.getByText("De woningen")).toBeInTheDocument()
    expect(screen.queryByText("De zaken")).toBeNull()
    expect(screen.getByText("De gegevens")).toBeInTheDocument()
    expect(router.state.location.search).toBe("?tab=woningen")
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
    useHomeownerAssociationSubsidy.mockReturnValue({
      data: undefined,
      isLoading: true
    })
    renderPage()

    expect(screen.queryByRole("link", { name: /Subsidies/ })).toBeNull()
  })

  it("keeps the subsidies tab in the URL while they load", () => {
    useHomeownerAssociationSubsidy.mockReturnValue({
      data: undefined,
      isLoading: true
    })
    renderPage("?tab=subsidies")

    expect(screen.getByRole("link", { name: "Subsidies" })).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  it("shows the subsidies tab with their number", () => {
    useHomeownerAssociationSubsidy.mockReturnValue({
      data: [{ id: 1 }, { id: 2 }],
      isLoading: false
    })
    renderPage()

    expect(
      screen.getByRole("link", { name: "Subsidies (2)" })
    ).toBeInTheDocument()
  })

  // "details" was a tab: old links have it.
  it.each(["onbekend", "details"])("opens the cases for ?tab=%s", (tab) => {
    renderPage(`?tab=${tab}`)
    expect(screen.getByText("De zaken")).toBeInTheDocument()
  })

  it("shows the map in a tab, only with a zip code", () => {
    renderPage("?tab=kaart")
    expect(screen.queryByRole("link", { name: "Kaart" })).toBeNull()
    cleanup()

    useHomeownerAssociation.mockReturnValue({
      data: { ...hoa, zip_code: "1011AB" },
      isLoading: false
    })
    renderPage("?tab=kaart")
    expect(screen.getByRole("link", { name: "Kaart" })).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByText("De kaart")).toBeInTheDocument()
  })
})
