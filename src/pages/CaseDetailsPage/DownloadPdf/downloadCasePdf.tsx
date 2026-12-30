import { downloadFile } from "@/utils/files"
import type { CasePdfProps } from "./CasePdfDocument"

/**
 * Makes the pdf of a case and downloads it. react-pdf (large) is only loaded
 * here, on the first download, so it doesn't slow down the start of the app.
 */
export const downloadCasePdf = async ({
  caseData,
  hoa
}: Pick<CasePdfProps, "caseData" | "hoa">): Promise<void> => {
  const [
    { pdf },
    { CasePdfDocument },
    { loadAmsterdamSans, AMSTERDAM_SANS, FALLBACK_FONT }
  ] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./CasePdfDocument"),
    import("./pdfFonts")
  ])

  let fontFamily = AMSTERDAM_SANS
  try {
    await loadAmsterdamSans()
  } catch (error) {
    console.error("Amsterdam Sans couldn't be loaded, using Helvetica:", error)
    fontFamily = FALLBACK_FONT
  }

  const blob = await pdf(
    <CasePdfDocument
      caseData={caseData}
      hoa={hoa}
      createdAt={new Date()}
      fontFamily={fontFamily}
    />
  ).toBlob()

  downloadFile(blob, `ZWD-${caseData.prefixed_dossier_id}.pdf`)
}
