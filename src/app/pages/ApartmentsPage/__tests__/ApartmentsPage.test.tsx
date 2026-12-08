import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { ApartmentsPage } from "../ApartmentsPage"

vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociation: () => [
    { name: "VvE Voorbeeld", number_of_apartments: 2 }
  ],
  useHomeownerAssociationApartments: () => [
    [
      { straatnaam: "Zeedijk", huisnummer: 1, postcode: "1012AA" },
      { straatnaam: "Amstel", huisnummer: 3, postcode: "1017AB" }
    ],
    { isBusy: false }
  ]
}))

const renderPage = () => {
  const router = createMemoryRouter(
    [{ path: "/vve/:hoaId/woningen", element: <ApartmentsPage /> }],
    { initialEntries: ["/vve/7/woningen"] }
  )
  render(<RouterProvider router={router} />)
  return router
}

const streets = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent)

describe("ApartmentsPage", () => {
  it("shows the apartments of the HOA, sorted on the address", () => {
    renderPage()

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Woningen (2) - VvE Voorbeeld"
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
    expect(router.state.location.search).toBe("?sorteer=-adres")
  })
})
