import { Button } from "@amsterdam/design-system-react"
import { DownloadIcon } from "@amsterdam/design-system-react-icons"
import { useCase, useHomeownerAssociation } from "app/api/hooks"
import createPdf from "./createPdf"

export const DownloadPdf: React.FC<{
  caseId: components["schemas"]["Case"]["id"]
}> = ({ caseId }) => {
  const { data: caseData } = useCase(caseId)
  const hoaId = caseData?.homeowner_association?.id
  const { data: hoaData } = useHomeownerAssociation(hoaId)
  return (
    caseData &&
    hoaData && (
      <Button
        icon={DownloadIcon}
        variant="secondary"
        onClick={() => createPdf(caseData, hoaData)}
      >
        Download PDF
      </Button>
    )
  )
}

export default DownloadPdf
