import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import ValueProvider from "app/state/context/ValueProvider"
import { HoasPage } from "../HoasPage"

const useHomeownerAssociations = vi.fn()

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))
vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCaseCloseReasons: () => ({ data: [] }),
  useHomeownerAssociations: (...args: unknown[]) =>
    useHomeownerAssociations(...args),
  useDistricts: () => ({ data: ["Centrum", "Noord"] }),
  useNeighborhoods: () => ({ data: [] }),
  useAdvisorsList: () => ({ data: [] }),
  useFases: () => ({
    data: [
      { id: 1, name: "Fase 0: Geen contact", position: 0 },
      { id: 3, name: "Fase 2: Advies", position: 2 }
    ]
  }),
  useTags: () => ({ data: [{ id: 4, name: "ALV" }] })
}))

const renderPage = (url: string) => {
  const router = createMemoryRouter(
    [
      { path: "/vve", element: <HoasPage /> },
      { path: "/vve/:hoaId", element: <p>VvE-details</p> }
    ],
    { initialEntries: [url] }
  )
  render(
    <ValueProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ValueProvider>
  )
  return router
}

describe("HoasPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    useHomeownerAssociations.mockReturnValue({
      data: { count: 1, results: [{ id: 7, name: "VvE Voorbeeld" }] },
      isLoading: false
    })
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

    fireEvent.change(screen.getByRole("combobox", { name: "Brieven" }), {
      target: { value: "2" }
    })

    expect(router.state.location.search).toBe("?minBrieven=2")
  })

  it("has the filters on fases and tags behind 'Alle filters'", () => {
    const router = renderPage("/vve?pagina=3")
    expect(screen.queryByRole("combobox", { name: "Fases" })).toBeNull()
    expect(screen.queryByRole("combobox", { name: "Tags" })).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Alle filters" }))
    expect(screen.queryByRole("button", { name: "Alle filters" })).toBeNull()

    fireEvent.keyDown(screen.getByRole("combobox", { name: "Fases" }), {
      key: "ArrowDown"
    })
    fireEvent.click(screen.getByRole("option", { name: "Fase 2: Advies" }))
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Tags" }), {
      key: "ArrowDown"
    })
    fireEvent.click(screen.getByRole("option", { name: "ALV" }))

    expect(router.state.location.search).toBe("?fase=3&tag=4")
    expect(useHomeownerAssociations).toHaveBeenLastCalledWith(
      expect.objectContaining({ fase: ["3"], tag: ["4"] })
    )
  })

  it("shows the filters on fases and tags when they are in the URL", () => {
    const router = renderPage("/vve?fase=3&tag=4")

    expect(screen.getByRole("combobox", { name: "Fases" })).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Verwijder filter: ALV" })
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Verwijder filter: Fase 2: Advies" })
    )
    expect(router.state.location.search).toBe("?tag=4")
  })

  it("shows the fase and the tags when you choose them in Kolomweergave", () => {
    useHomeownerAssociations.mockReturnValue({
      data: {
        count: 2,
        results: [
          {
            id: 7,
            name: "VvE Voorbeeld",
            fase: { id: 3, name: "Fase 2: Advies", color: "azure" },
            tags: [
              { id: 4, name: "ALV" },
              { id: 2, name: "Cursus" }
            ]
          },
          { id: 8, name: "VvE Leeg", fase: null, tags: [] }
        ]
      },
      isLoading: false
    })
    renderPage("/vve")
    const getHeaders = () =>
      screen.getAllByRole("columnheader").map((th) => th.textContent)
    // In the dialog, which is closed here.
    const getCheckbox = (name: string) =>
      screen.getByRole("checkbox", { name, hidden: true })
    const defaultHeaders = [
      "Statutaire naam",
      "Appartementen",
      "Stadsdeel",
      "Buurt",
      "Cursisten",
      "Brieven",
      "Advies",
      "Activatieteam",
      ""
    ]

    expect(getHeaders()).toEqual(defaultHeaders)
    expect(
      screen.getByRole("button", { name: "Kolomweergave" })
    ).toBeInTheDocument()
    expect(getCheckbox("Statutaire naam (verplicht)")).toBeDisabled()

    fireEvent.click(getCheckbox("Fase"))
    fireEvent.click(getCheckbox("Tags"))

    expect(getHeaders()).toEqual([
      ...defaultHeaders.slice(0, -1),
      "Fase",
      "Tags",
      ""
    ])
    expect(screen.getByText("Fase 2: Advies")).toHaveClass("ams-badge--azure")
    const tagList = screen.getByText("ALV").closest("ul")!
    expect(
      within(tagList)
        .getAllByRole("listitem")
        .map((item) => item.textContent)
    ).toEqual(["ALV", "Cursus"])
    expect(screen.getAllByText("-")).toHaveLength(2)

    fireEvent.click(
      screen.getByRole("button", {
        name: "Standaardinstellingen",
        hidden: true
      })
    )
    expect(getHeaders()).toEqual(defaultHeaders)
  })

  it("goes to the HOA when you click its row", () => {
    const router = renderPage("/vve")

    fireEvent.click(screen.getByText("VvE Voorbeeld"))

    expect(router.state.location.pathname).toBe("/vve/7")
  })
})
