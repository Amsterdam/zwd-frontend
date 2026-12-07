import { useCaseEvents } from "app/state/rest"
import { Heading } from "@amsterdam/design-system-react"
import { SmallSkeleton, Timeline } from "app/components"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

export const CaseEvents: React.FC<Props> = ({ caseId }) => {
  const [data, { isBusy }] = useCaseEvents(caseId)

  const events = data ? [...data]?.reverse() : []

  if (isBusy) {
    return <SmallSkeleton height={4} />
  }

  return (
    <div style={{ marginBottom: "32px" }}>
      {/* TODO step 4 (Zaakdetails): a Card with this title. */}
      <Heading level={3}>Zaakhistorie</Heading>
      <Timeline events={events} style={{ marginTop: "32px" }} />
    </div>
  )
}

export default CaseEvents
