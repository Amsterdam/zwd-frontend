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
  useNeighborhoods: () => [[]]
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

  it("goes to the HOA when you click its row", () => {
    const router = renderPage("/vve")

    fireEvent.click(screen.getByText("VvE Voorbeeld"))

    expect(router.state.location.pathname).toBe("/vve/7")
  })
})
