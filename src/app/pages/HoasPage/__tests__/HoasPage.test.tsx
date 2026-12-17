import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { HoasPage } from "../HoasPage"

const useHomeownerAssociations = vi.fn()

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))
vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociations: (...args: unknown[]) =>
    useHomeownerAssociations(...args),
  useDistricts: () => [["Centrum", "Noord"]],
  useNeighborhoods: () => [[]],
  useAdvisorsList: () => [[]],
  useCaseCloseReasons: () => [[]],
  useFases: () => [
    [
      { id: 1, name: "Fase 0: Geen contact", position: 0 },
      { id: 3, name: "Fase 2: Advies", position: 2 }
    ]
  ],
  useTags: () => [[{ id: 4, name: "ALV" }]]
}))

const renderPage = (url: string) => {
  const router = createMemoryRouter(
    [
      { path: "/vve", element: <HoasPage /> },
      { path: "/vve/:hoaId", element: <p>VvE-details</p> }
    ],
    { initialEntries: [url] }
  )
  render(<RouterProvider router={router} />)
  return router
}

describe("HoasPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    useHomeownerAssociations.mockReturnValue([
      { count: 1, results: [{ id: 7, name: "VvE Voorbeeld" }] },
      { isBusy: false }
    ])
  })

  it("sorts on the name by default, so the pages are stable", () => {
    renderPage("/vve")

    expect(useHomeownerAssociations).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: { dataIndex: "name", order: "ASCEND" }
      })
    )
    expect(
      screen.getByRole("heading", { level: 1, name: "VvE-overzicht (1)" })
    ).toBeInTheDocument()
  })

  it("has a label for each count filter", () => {
    const router = renderPage("/vve")

    fireEvent.change(screen.getByLabelText("Brieven"), {
      target: { value: "2" }
    })

    expect(router.state.location.search).toBe("?minBrieven=2")
  })

  it("has the filters on fases and tags behind 'Alle filters'", () => {
    const router = renderPage("/vve?pagina=3")
    expect(screen.queryByLabelText("Fases")).toBeNull()
    expect(screen.queryByLabelText("Tags")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Alle filters" }))
    expect(screen.queryByRole("button", { name: "Alle filters" })).toBeNull()

    fireEvent.keyDown(screen.getByLabelText("Fases"), { key: "ArrowDown" })
    fireEvent.click(screen.getByRole("option", { name: "Fase 2: Advies" }))
    fireEvent.keyDown(screen.getByLabelText("Tags"), { key: "ArrowDown" })
    fireEvent.click(screen.getByRole("option", { name: "ALV" }))

    expect(router.state.location.search).toBe("?fase=3&tag=4")
    expect(useHomeownerAssociations).toHaveBeenLastCalledWith(
      expect.objectContaining({ fase: ["3"], tag: ["4"] })
    )
  })

  it("shows the filters on fases and tags when they are in the URL", () => {
    const router = renderPage("/vve?fase=3&tag=4")

    expect(screen.getByLabelText("Fases")).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Verwijder filter: ALV" })
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Verwijder filter: Fase 2: Advies" })
    )
    expect(router.state.location.search).toBe("?tag=4")
  })

  it("goes to the HOA when you click its row", () => {
    const router = renderPage("/vve")

    fireEvent.click(screen.getByText("VvE Voorbeeld"))

    expect(router.state.location.pathname).toBe("/vve/7")
  })
})
