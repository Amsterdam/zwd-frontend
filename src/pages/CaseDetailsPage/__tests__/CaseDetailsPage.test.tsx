import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { CaseDetailsPage } from "../CaseDetailsPage"

const { useCase } = vi.hoisted(() => ({ useCase: vi.fn() }))

vi.mock("@/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useCase
}))

// The content of the blocks is tested on its own.
vi.mock("../Workflows/Workflows", () => ({ default: () => <p>De taken</p> }))
vi.mock("../AddSubtask/AddSubtask", () => ({
  default: () => <button>Extra taak opvoeren</button>
}))
vi.mock("../Documents/DocumentsTable/DocumentsTable", () => ({
  default: () => <p>De documenten</p>
}))
vi.mock("../Documents/AddDocument", () => ({
  default: () => <button>Document toevoegen</button>
}))
vi.mock("../WorkflowInstances/WorkflowInstances", () => ({
  default: () => <p>De processen</p>
}))
vi.mock("../CaseEvents/CaseEvents", () => ({
  default: () => <p>De historie</p>
}))
vi.mock("../DownloadPdf/DownloadPdf", () => ({ default: () => null }))

const caseItem = {
  id: 12,
  prefixed_dossier_id: "12EAG",
  application_type: "Advies",
  status: "Cursus",
  homeowner_association: { id: 7, name: "VvE Voorbeeld" }
}

// jsdom has no matchMedia.
let isWide = true
window.matchMedia = (query: string) =>
  ({
    matches: isWide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }) as unknown as MediaQueryList

const renderPage = (search = "") => {
  const router = createMemoryRouter(
    [{ path: "/zaken/:caseId", element: <CaseDetailsPage /> }],
    {
      initialEntries: [{ pathname: "/zaken/12", search, state: { from: "/" } }]
    }
  )
  const { container } = render(<RouterProvider router={router} />)
  return { router, container }
}

describe("CaseDetailsPage", () => {
  beforeEach(() => {
    isWide = true
    useCase.mockReturnValue({ data: caseItem, error: null })
  })

  it("shows the information, the open tasks and the history", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { name: "Zaakinformatie" })
    ).toBeVisible()
    expect(screen.getByText("12EAG")).toBeVisible()
    expect(screen.getByRole("link", { name: "VvE Voorbeeld" })).toBeVisible()
    expect(screen.getByRole("tab", { name: "Open taken" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    expect(screen.getByText("De taken")).toBeVisible()
    expect(screen.getByText("Extra taak opvoeren")).toBeVisible()
    expect(screen.getByText("De historie")).toBeVisible()
  })

  it.each([
    { wide: true, count: 2 },
    { wide: false, count: 1 }
  ])("shows the information in $count list(s)", ({ wide, count }) => {
    isWide = wide
    const { container } = renderPage()

    const terms = Array.from(container.querySelectorAll("dt"))
    expect(container.querySelectorAll("dl")).toHaveLength(count)
    expect(terms.map((term) => term.textContent)).toEqual([
      "VvE",
      "Zaak ID",
      "Aanvraag",
      "Aanvraagdatum",
      "Status"
    ])
  })

  it("opens the documents with their own action, keeping the breadcrumbs", () => {
    const { router } = renderPage()

    fireEvent.click(screen.getByRole("tab", { name: "Documenten" }))

    expect(screen.getByText("De documenten")).toBeVisible()
    expect(screen.getByText("Document toevoegen")).toBeVisible()
    expect(screen.queryByText("Extra taak opvoeren")).toBeNull()
    expect(router.state.location.search).toBe("?tab=documenten")
    expect(router.state.location.state).toEqual({ from: "/" })
  })

  it("opens the tab in the URL", () => {
    renderPage("?tab=processen")
    expect(screen.getByText("De processen")).toBeVisible()
  })

  it.each([
    { status: 404, isNotFound: true },
    { status: 500, isNotFound: false }
  ])("is the 404 page only for a 404 ($status)", ({ status, isNotFound }) => {
    useCase.mockReturnValue({ data: undefined, error: { status, message: "" } })
    renderPage()

    expect(
      screen.queryByRole("heading", { name: "Zaakdetails" }) === null
    ).toBe(isNotFound)
  })

  it("shows skeletons while the case loads", () => {
    useCase.mockReturnValue({ data: undefined, error: null })
    renderPage()

    expect(screen.getByRole("heading", { name: "Zaakdetails" })).toBeVisible()
    expect(screen.queryByText("De taken")).toBeNull()
    expect(screen.queryByText("12EAG")).toBeNull()
  })
})
