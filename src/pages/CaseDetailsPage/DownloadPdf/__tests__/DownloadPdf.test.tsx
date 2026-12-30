import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { DownloadPdf } from "../DownloadPdf"

const { toBlob, loadAmsterdamSans, downloadFile, CasePdfDocument, pdf } =
  vi.hoisted(() => {
    const toBlob = vi.fn()
    return {
      toBlob,
      loadAmsterdamSans: vi.fn(),
      downloadFile: vi.fn(),
      CasePdfDocument: vi.fn(),
      pdf: vi.fn((document: React.ReactElement<{ fontFamily: string }>) => ({
        document,
        toBlob
      }))
    }
  })

vi.mock("@react-pdf/renderer", () => ({ pdf }))
vi.mock("../CasePdfDocument", () => ({ CasePdfDocument }))
vi.mock("../pdfFonts", () => ({
  loadAmsterdamSans,
  AMSTERDAM_SANS: "Amsterdam Sans",
  FALLBACK_FONT: "Helvetica"
}))
vi.mock("@/utils/files", () => ({ downloadFile }))
vi.mock("@/api/hooks", () => ({
  useCase: () => ({
    data: { prefixed_dossier_id: "12ABC", homeowner_association: { id: 7 } }
  }),
  useHomeownerAssociation: () => ({ data: { name: "VvE Voorbeeld" } })
}))

const getButton = () => screen.getByRole("button", { name: "Download PDF" })
const getFont = () => pdf.mock.calls[0][0].props.fontFamily

describe("DownloadPdf", () => {
  const blob = new Blob(["%PDF"])

  beforeEach(() => {
    vi.clearAllMocks()
    toBlob.mockResolvedValue(blob)
    loadAmsterdamSans.mockResolvedValue(undefined)
    render(
      <ToastProvider>
        <DownloadPdf caseId={12} />
      </ToastProvider>
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("downloads the pdf, one at a time", async () => {
    fireEvent.click(getButton())
    expect(getButton()).toBeDisabled()

    await waitFor(() =>
      expect(downloadFile).toHaveBeenCalledWith(blob, "ZWD-12ABC.pdf")
    )
    expect(getFont()).toBe("Amsterdam Sans")
    await waitFor(() => expect(getButton()).toBeEnabled())
  })

  it("uses Helvetica if Amsterdam Sans can't be loaded", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    loadAmsterdamSans.mockRejectedValue(new Error("offline"))
    fireEvent.click(getButton())

    await waitFor(() => expect(downloadFile).toHaveBeenCalled())
    expect(getFont()).toBe("Helvetica")
  })

  it("says that the pdf could not be made", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    toBlob.mockRejectedValue(new Error("broken"))
    fireEvent.click(getButton())

    expect(await screen.findByText("PDF niet gedownload")).toBeVisible()
    expect(downloadFile).not.toHaveBeenCalled()
    expect(getButton()).toBeEnabled()
  })
})
