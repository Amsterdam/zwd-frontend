import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { HoaApartments } from "../HoaApartments"

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationApartments: () => ({
    data: [
      { straatnaam: "Zeedijk", huisnummer: 1, postcode: "1012AA" },
      { straatnaam: "Amstel", huisnummer: 3, postcode: "1017AB" }
    ],
    isLoading: false
  })
}))

const hoa = {
  id: 7,
  name: "VvE Voorbeeld",
  number_of_apartments: 2
} as components["schemas"]["HomeownerAssociation"]

const renderPage = () => {
  const router = createMemoryRouter(
    [{ path: "/vve/:hoaId", element: <HoaApartments hoa={hoa} /> }],
    { initialEntries: ["/vve/7?tab=woningen"] }
  )
  render(<RouterProvider router={router} />)
  return router
}

const streets = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent)

describe("HoaApartments", () => {
  it("shows the apartments of the HOA, sorted on the address", () => {
    renderPage()

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Woningen (2)"
      })
    ).toBeInTheDocument()
    expect(streets()).toEqual(["Amstel", "Zeedijk"])
  })

  it("puts another order in the URL", () => {
    const router = renderPage()

    fireEvent.change(screen.getByLabelText("Sorteren op"), {
      target: { value: "adres:DESCEND" }
    })

    expect(streets()).toEqual(["Zeedijk", "Amstel"])
    expect(router.state.location.search).toBe("?tab=woningen&sorteer=-adres")
  })
})
