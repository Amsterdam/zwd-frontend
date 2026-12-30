import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { ImportPage } from "../ImportPage"
import ImportResult from "../ImportResult"

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useLetterImport: () => ({ mutate: vi.fn(), isPending: false }),
  useCourseParticipantImport: () => ({ mutate: vi.fn(), isPending: false })
}))

vi.mock("app/components/toasts/useToast", () => ({
  useToast: () => ({ showToast: vi.fn() })
}))

vi.mock("app/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useUserFullName: () => "Jan Jansen"
}))

const renderPage = () =>
  render(
    <RouterProvider
      router={createMemoryRouter([{ path: "/", element: <ImportPage /> }])}
    />
  )

describe("ImportPage", () => {
  it("shows the form once a type is chosen", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Gegevens importeren" })
    ).toBeVisible()
    expect(screen.queryByRole("button", { name: "Importeren" })).toBeNull()

    fireEvent.click(screen.getByRole("radio", { name: "Verzonden brieven" }))

    expect(screen.getByText("Welk bestand wil je importeren?")).toBeVisible()
    expect(screen.getByRole("button", { name: "Importeren" })).toBeVisible()
    // The explanation beside the form.
    expect(
      screen.getByRole("complementary").querySelector("h2")
    ).toHaveTextContent("Uitleg")
  })
})

describe("ImportResult", () => {
  const result = {
    counts: { total: 3, failed: 1 },
    errors: [{ row_number: 2, field: "VvE", message: "Onbekende VvE" }]
  }

  it("shows the errors with a button to download them", () => {
    const onDownload = vi.fn()
    render(<ImportResult result={result} onDownloadFailedRows={onDownload} />)

    expect(screen.getByText("De import is deels geslaagd")).toBeVisible()
    expect(screen.getByRole("heading", { name: "Fouten (1)" })).toBeVisible()
    expect(screen.getByText("Onbekende VvE")).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Download fouten" }))
    expect(onDownload).toHaveBeenCalled()
  })

  it("has no download button without failed rows to download", () => {
    render(<ImportResult result={result} />)

    expect(screen.queryByRole("button", { name: "Download fouten" })).toBeNull()
  })
})
