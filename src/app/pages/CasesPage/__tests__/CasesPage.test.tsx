import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { CasesPage } from "../CasesPage"

const useCases = vi.fn()

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))
vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCases: (...args: unknown[]) => useCases(...args),
  useCaseCloseReasons: () => ({ data: [] }),
  useAdvisorsList: () => ({ data: [] }),
  useCaseStatuses: () => ({ data: ["Open", "Afgesloten"] }),
  useDistricts: () => ({ data: ["Centrum", "Noord"] }),
  useNeighborhoods: () => ({ data: [] }),
  useFases: () => ({ data: undefined }),
  useTags: () => ({ data: undefined })
}))

const cases = [
  {
    id: 12,
    prefixed_dossier_id: "ZWD-12",
    homeowner_association: { name: "VvE Voorbeeld" },
    status: "Open",
    request_date: "2026-03-01",
    updated: "2026-03-02"
  }
]

const renderPage = (url: string) => {
  const router = createMemoryRouter(
    [
      { path: "/zaken", element: <CasesPage /> },
      { path: "/zaken/:caseId", element: <p>Zaakdetails</p> }
    ],
    { initialEntries: [url] }
  )
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  )
  return router
}

describe("CasesPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    useCases.mockReturnValue({
      data: { count: 1, results: cases },
      isLoading: false
    })
  })

  it("asks the API for the filters and sorting in the URL", () => {
    renderPage("/zaken?stadsdeel=Noord&toon=gesloten&sorteer=-gewijzigd")

    expect(useCases).toHaveBeenLastCalledWith(
      expect.objectContaining({
        district: ["Noord"],
        isClosedFilter: "true",
        sorting: { dataIndex: "updated", order: "DESCEND" }
      })
    )
    expect(
      screen.getByRole("heading", { level: 1, name: "Zakenoverzicht (1)" })
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText<HTMLSelectElement>("Sorteren op").selectedOptions[0]
        .textContent
    ).toBe("Laatst gewijzigd nieuw-oud")
  })

  it("puts a sorting in the URL, back on page 1", () => {
    const router = renderPage("/zaken?pagina=3")

    fireEvent.change(screen.getByLabelText("Sorteren op"), {
      target: { value: "status:ASCEND" }
    })

    expect(router.state.location.search).toBe("?sorteer=status")
  })

  it("clears the filters but keeps the sorting", () => {
    const router = renderPage("/zaken?stadsdeel=Noord&sorteer=status")

    fireEvent.click(screen.getByRole("button", { name: "Wis alle filters" }))

    expect(router.state.location.search).toBe("?sorteer=status")
    expect(
      screen.queryByRole("button", { name: "Wis alle filters" })
    ).not.toBeInTheDocument()
  })

  it("brings you back to your last filters from a link without them", () => {
    window.sessionStorage.setItem("zwd.casesFilters", "stadsdeel=Centrum")

    const router = renderPage("/zaken")

    expect(router.state.location.search).toBe("?stadsdeel=Centrum")
  })

  it("keeps the rows clickable", () => {
    const router = renderPage("/zaken")

    fireEvent.click(screen.getByText("VvE Voorbeeld"))

    expect(router.state.location.pathname).toBe("/zaken/12")
  })
})
