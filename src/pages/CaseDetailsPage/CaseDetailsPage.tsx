import { useParams } from "react-router"
import { Grid, Skeleton } from "@amsterdam/design-system-react"
import { useCase } from "@/api/hooks"
import { normalizeApiError } from "@/api/utils/normalizeApiError"
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage"
import { PageHeading, SectionHeading } from "@/components"
import CaseEvents from "./CaseEvents/CaseEvents"
import CaseInformation from "./CaseInformation"
import CaseWork from "./CaseWork"

const LoadingBlock: React.FC = () => (
  <Skeleton>
    <Skeleton.Paragraph lines={4} />
  </Skeleton>
)

/**
 * A case, in blocks below each other (as in zaken-frontend): its facts, what
 * is done on it (tasks, documents, processes) and its history. While the case
 * loads, skeletons are in place of the content.
 */
export const CaseDetailsPage: React.FC = () => {
  const { caseId } = useParams()
  const id = Number(caseId)
  const isValidId = Number.isInteger(id) && id > 0
  const { data: caseItem, error } = useCase(isValidId ? id : undefined)

  if (!isValidId || (error && normalizeApiError(error).status === 404)) {
    return <NotFoundPage />
  }

  return (
    <>
      <PageHeading label="Zaakdetails" />
      <Grid.Cell span="all">
        <CaseInformation caseItem={caseItem} loading={!caseItem} />
      </Grid.Cell>
      <Grid.Cell span="all">
        {caseItem ? (
          <CaseWork caseId={caseItem.id} />
        ) : (
          <>
            <SectionHeading title="Behandeling" />
            <LoadingBlock />
          </>
        )}
      </Grid.Cell>
      <Grid.Cell span="all">
        <SectionHeading title="Zaakhistorie" />
        {caseItem ? <CaseEvents caseId={caseItem.id} /> : <LoadingBlock />}
      </Grid.Cell>
    </>
  )
}

export default CaseDetailsPage
