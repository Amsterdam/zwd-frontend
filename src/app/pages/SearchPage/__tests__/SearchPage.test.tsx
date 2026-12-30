import { describe, it, expect, vi, beforeEach } from "vitest"
import { act, render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { SearchPage } from "../SearchPage"

const useBagPdok = vi.fn()
const useHomeownerAssociationSearch = vi.fn()

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useBagPdok: (searchString?: string) => useBagPdok(searchString),
  useHomeownerAssociationSearch: (...args: unknown[]) =>
    useHomeownerAssociationSearch(...args)
}))
const renderPage = (url: string) => {
  const router = createMemoryRouter(
    [
      { path: "/zoeken", element: <SearchPage /> },
      { path: "/adres/:bagId", element: <p>Adres</p> }
    ],
    { initialEntries: [url] }
  )
  render(<RouterProvider router={router} />)
  return router
}

describe("SearchPage", () => {
  beforeEach(() => {
    useBagPdok.mockReturnValue({
      data: {
        response: {
          docs: [
            { adresseerbaarobject_id: "0363", weergavenaam: "Amstel 1" },
            { weergavenaam: "Amstel (straat, zonder bagId)" }
          ]
        }
      },
      isLoading: false
    })
    useHomeownerAssociationSearch.mockReturnValue({
      data: [
        { votIdentificatie: "0400", brkVveStatutaireNaam: "VvE Voorbeeld" }
      ],
      isLoading: false
    })
  })

  it("asks for at least 3 characters", () => {
    renderPage("/zoeken?zoekterm=Am")

    expect(
      screen.getByText("Voer minimaal 3 tekens in om te zoeken.")
    ).toBeInTheDocument()
    expect(useBagPdok).toHaveBeenLastCalledWith(undefined)
  })

  it("lists the addresses with a bagId as links", () => {
    const router = renderPage("/zoeken?zoekterm=Amstel")

    const summary = screen.getByText(/gevonden voor “Amstel”/)
    expect(summary).toHaveTextContent("1 adres gevonden")
    expect(summary).not.toHaveTextContent("maximaal")
    fireEvent.click(screen.getByRole("link", { name: "Amstel 1" }))

    expect(router.state.location.pathname).toBe("/adres/0363")
  })

  it("says when there are more addresses than are shown", () => {
    useBagPdok.mockReturnValue({
      data: {
        response: {
          numFound: 40,
          docs: [{ adresseerbaarobject_id: "0363", weergavenaam: "Amstel 1" }]
        }
      },
      isLoading: false
    })
    renderPage("/zoeken?zoekterm=Amstel")

    expect(screen.getByText(/gevonden voor “Amstel”/)).toHaveTextContent(
      "(maximaal 25 getoond)"
    )
  })

  it.each(["", "&zoekOp=vve"])(
    "says that the search failed, not that nothing was found (%s)",
    (param) => {
      const failed = { data: undefined, isLoading: false, isError: true }
      useBagPdok.mockReturnValue(failed)
      useHomeownerAssociationSearch.mockReturnValue(failed)
      renderPage(`/zoeken?zoekterm=Amstel${param}`)

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Zoeken is niet gelukt."
      )
      expect(screen.queryByText(/^Geen .* gevonden/)).toBeNull()
    }
  )

  it("searches on the name of a HOA with the switch", () => {
    const router = renderPage("/zoeken?zoekterm=Voorbeeld")

    fireEvent.click(screen.getByLabelText("Zoek op VvE naam"))

    expect(router.state.location.search).toContain("zoekOp=vve")
    expect(
      screen.getByRole("heading", { level: 1, name: "VvE zoeken" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "VvE Voorbeeld" })).toHaveAttribute(
      "href",
      "/adres/0400"
    )
  })

  it("searches after typing has stopped, or at once with Enter", () => {
    vi.useFakeTimers()
    renderPage("/zoeken")

    const input = screen.getByRole("searchbox")
    fireEvent.change(input, { target: { value: "Amstel" } })
    expect(useBagPdok).not.toHaveBeenLastCalledWith("Amstel")

    act(() => vi.advanceTimersByTime(750))
    expect(useBagPdok).toHaveBeenLastCalledWith("Amstel")

    fireEvent.change(input, { target: { value: "Amstel 1" } })
    fireEvent.submit(input)
    expect(useBagPdok).toHaveBeenLastCalledWith("Amstel 1")
    vi.useRealTimers()
  })
})
