import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { DownloadIcon } from "@amsterdam/design-system-react-icons"
import { useCase, useHomeownerAssociation } from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"
import { downloadCasePdf } from "./downloadCasePdf"

export const DownloadPdf: React.FC<{
  caseId: components["schemas"]["Case"]["id"]
}> = ({ caseId }) => {
  const [isDownloading, setIsDownloading] = useState(false)
  const { showToast } = useToast()
  const { data: caseData } = useCase(caseId)
  const hoaId = caseData?.homeowner_association?.id
  const { data: hoa } = useHomeownerAssociation(hoaId)

  if (!caseData || !hoa) return null

  const onDownload = async () => {
    setIsDownloading(true)
    try {
      await downloadCasePdf({ caseData, hoa })
    } catch (error) {
      console.error("The pdf couldn't be made:", error)
      showToast({
        severity: "error",
        title: "PDF niet gedownload",
        description:
          "Er ging iets mis. Ververs de pagina en probeer het opnieuw."
      })
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <Button
      icon={DownloadIcon}
      variant="secondary"
      onClick={() => void onDownload()}
      disabled={isDownloading}
    >
      Download PDF
    </Button>
  )
}

export default DownloadPdf
