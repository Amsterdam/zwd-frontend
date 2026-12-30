import { afterEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { DownloadHoaExcel } from "app/components/DownloadHoaExcel/DownloadHoaExcel"
import { defaultCasesFilters } from "app/pages/CasesPage/useCasesFilters"
import { defaultHoasFilters } from "app/pages/HoasPage/useHoasFilters"
import { DownloadExcel } from "./DownloadExcel"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

describe("the Excel downloads", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it.each([
    ["cases", <DownloadExcel key="cases" filters={defaultCasesFilters} />],
    ["HOAs", <DownloadHoaExcel key="hoas" filters={defaultHoasFilters} />]
  ])("says that the Excel of the %s failed", async (_name, button) => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 500 }))
    )
    render(<ToastProvider>{button}</ToastProvider>)
    fireEvent.click(screen.getByRole("button", { name: "Download Excel" }))

    expect(await screen.findByText("Excel niet gedownload")).toBeVisible()
    expect(screen.getByRole("button", { name: "Download Excel" })).toBeEnabled()
  })
})
