import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { TasksPage } from "../TaskPage"

const useTasks = vi.fn()

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))
vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAdvisorsList: () => ({ data: [] }),
  useCaseStatuses: () => ({ data: ["Open"] }),
  useDistricts: () => ({ data: ["Centrum", "Noord"] }),
  useNeighborhoods: () => ({ data: [] }),
  useFases: () => ({ data: undefined }),
  useTags: () => ({ data: undefined })
}))
vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useTasks: (...args: unknown[]) => useTasks(...args),
  useTaskNames: () => [["Beoordelen aanvraag"]]
}))

const tasks = [
  {
    id: 5,
    name: "Beoordelen aanvraag",
    created: "2026-03-01T10:00:00",
    case: {
      id: 12,
      prefixed_dossier_id: "ZWD-12",
      homeowner_association: { name: "VvE Voorbeeld" }
    }
  }
]

const renderPage = (url: string) => {
  const router = createMemoryRouter(
    [
      { path: "/taken", element: <TasksPage /> },
      { path: "/zaken/:caseId", element: <p>Zaakdetails</p> }
    ],
    { initialEntries: [url] }
  )
  render(<RouterProvider router={router} />)
  return router
}

describe("TasksPage", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    useTasks.mockReturnValue([{ count: 1, results: tasks }, { isBusy: false }])
  })

  it("asks the API for the filters and sorting in the URL", () => {
    renderPage("/taken?taak=Beoordelen+aanvraag&sorteer=vve")

    expect(useTasks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        taskName: "Beoordelen aanvraag",
        sorting: {
          dataIndex: "case.homeowner_association.name",
          order: "ASCEND"
        }
      })
    )
    expect(
      screen.getByRole("heading", { level: 1, name: "Takenoverzicht (1)" })
    ).toBeInTheDocument()
  })

  it("puts a filter in the URL, back on page 1", () => {
    const router = renderPage("/taken?pagina=3")

    fireEvent.change(screen.getByRole("combobox", { name: "Open taak" }), {
      target: { value: "Beoordelen aanvraag" }
    })

    expect(router.state.location.search).toBe("?taak=Beoordelen+aanvraag")
  })

  it("brings you back to your last filters from a link without them", () => {
    window.sessionStorage.setItem("zwd.tasksFilters", "stadsdeel=Noord")

    const router = renderPage("/taken")

    expect(router.state.location.search).toBe("?stadsdeel=Noord")
  })

  it("goes to the case of a task when you click its row", () => {
    const router = renderPage("/taken")

    fireEvent.click(screen.getByText("VvE Voorbeeld"))

    expect(router.state.location.pathname).toBe("/zaken/12")
  })
})
