import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { BpmnPage } from "../BpmnPage"

const rest = vi.hoisted(() => ({
  modelNamesBusy: false,
  fileBusy: true
}))

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useBpmnModelNames: () => ({
    data: rest.modelNamesBusy ? undefined : ["sluiten"],
    isLoading: rest.modelNamesBusy
  }),
  useBpmnModels: () => ({
    data: ["0.2.0", "0.10.0", "0.9.0"].map((version) => ({
      model: "sluiten",
      version
    })),
    isLoading: false
  }),
  useBpmnFile: () => ({ data: undefined, isLoading: rest.fileBusy })
}))

// bpmn-js needs a real browser (SVG layout); the page is what is tested here.
vi.mock("../BpmnDiagramViewer/BpmnDiagramViewer", () => ({
  default: () => <div>diagram</div>
}))

const renderPage = (url: string) =>
  render(
    <RouterProvider
      router={createMemoryRouter([{ path: "/bpmn", element: <BpmnPage /> }], {
        initialEntries: [url]
      })}
    />
  )

describe("BpmnPage", () => {
  it("shows the name only, until a name is chosen", () => {
    rest.modelNamesBusy = false
    renderPage("/bpmn")

    expect(
      screen.getByRole("heading", { level: 1, name: "BPMN" })
    ).toBeVisible()
    expect(screen.getByLabelText("Naam")).toBeEnabled()
    expect(screen.queryByLabelText("Versie")).toBeNull()
    expect(
      screen.getByText(/visuele weergave van een werkproces/)
    ).toBeVisible()
  })

  it("keeps a disabled field while the names load", () => {
    rest.modelNamesBusy = true
    renderPage("/bpmn")

    expect(screen.getByLabelText("Naam")).toBeDisabled()
    expect(screen.getByRole("option", { name: "Laden..." })).toBeInTheDocument()
  })

  it("shows a skeleton while the diagram loads", () => {
    rest.modelNamesBusy = false
    rest.fileBusy = true
    const { container } = renderPage("/bpmn?model=sluiten&version=0.2.0")

    expect(screen.getByLabelText("Versie")).toHaveValue("0.2.0")
    expect(container.querySelector(".ams-skeleton")).not.toBeNull()
  })

  it("shows the newest version of a model, the newest first", () => {
    rest.modelNamesBusy = false
    renderPage("/bpmn?model=sluiten")

    expect(screen.getByLabelText("Versie")).toHaveValue("0.10.0")
    expect(
      screen
        .getAllByRole("option")
        .filter((option) => option.closest("#bpmn-version"))
        .map((option) => option.textContent)
    ).toEqual(["0.10.0", "0.9.0", "0.2.0"])
  })
})
