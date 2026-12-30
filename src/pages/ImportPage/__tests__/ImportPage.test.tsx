import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { ImportPage } from "../ImportPage"
import ImportResult from "../ImportResult"

const { importLetters, importParticipants } = vi.hoisted(() => ({
  importLetters: vi.fn(),
  importParticipants: vi.fn()
}))

vi.mock("@/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useLetterImport: () => ({ mutate: importLetters, isPending: false }),
  useCourseParticipantImport: () => ({
    mutate: importParticipants,
    isPending: false
  })
}))

vi.mock("@/components/toasts/useToast", () => ({
  useToast: () => ({ showToast: vi.fn() })
}))

vi.mock("@/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useUserFullName: () => "Jan Jansen"
}))

const renderPage = () =>
  render(
    <RouterProvider
      router={createMemoryRouter([{ path: "/", element: <ImportPage /> }])}
    />
  )

const chooseFile = (name: string) =>
  fireEvent.change(screen.getByLabelText("Welk bestand wil je importeren?"), {
    target: { files: [new File(["x"], name)] }
  })
const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Importeren" }))

describe("ImportPage", () => {
  beforeEach(() => {
    importLetters.mockReset()
    importParticipants.mockReset()
    window.scrollTo = vi.fn()
  })

  it("sends the letters, with the user as the author", async () => {
    importLetters.mockImplementation((_data, { onSuccess }) =>
      onSuccess({ counts: { total: 3, failed: 0 } })
    )
    renderPage()
    fireEvent.click(screen.getByRole("radio", { name: "Verzonden brieven" }))
    chooseFile("brieven.CSV")
    fireEvent.change(screen.getByLabelText("Wanneer is de brief verzonden?"), {
      target: { value: "2026-01-02" }
    })
    fireEvent.change(screen.getByLabelText("Beschrijving"), {
      target: { value: "Uitnodiging" }
    })
    submit()

    expect(await screen.findByText("De import is geslaagd")).toBeVisible()
    const data = importLetters.mock.calls[0][0] as FormData
    expect((data.get("file") as File).name).toBe("brieven.CSV")
    expect(data.get("date")).toBe("2026-01-02")
    expect(data.get("author_name")).toBe("Jan Jansen")
    expect(data.get("description")).toBe("Uitnodiging")
  })

  it("only takes a CSV file, and starts empty for another import", async () => {
    renderPage()
    fireEvent.click(screen.getByRole("radio", { name: "Verzonden brieven" }))
    submit()
    expect(
      await screen.findByRole("link", { name: "Vul een beschrijving in." })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("radio", { name: "Cursusdeelnemers" }))
    expect(screen.queryByText("Kies een bestand.")).toBeNull()
    chooseFile("deelnemers.xlsx")
    submit()
    expect(
      await screen.findByRole("link", { name: "Kies een CSV-bestand." })
    ).toBeInTheDocument()

    chooseFile("deelnemers.csv")
    submit()
    await waitFor(() => expect(importParticipants).toHaveBeenCalledOnce())
    expect([...importParticipants.mock.calls[0][0].keys()]).toEqual(["file"])
  })

  it("says that the import failed, and keeps the file", async () => {
    importParticipants.mockImplementation((_data, { onError }) => onError())
    renderPage()
    fireEvent.click(screen.getByRole("radio", { name: "Cursusdeelnemers" }))
    chooseFile("deelnemers.csv")
    submit()

    expect(
      await screen.findByText("Er is een fout opgetreden bij het importeren")
    ).toBeVisible()
    submit()
    await waitFor(() => expect(importParticipants).toHaveBeenCalledTimes(2))
  })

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
