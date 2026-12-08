import { Skeleton } from "@amsterdam/design-system-react"
import { useCaseEvents } from "app/state/rest"
import { Timeline } from "app/components"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

/** The history of a case, the newest first. */
export const CaseEvents: React.FC<Props> = ({ caseId }) => {
  const [data, { isBusy }] = useCaseEvents(caseId)

  if (isBusy) {
    return (
      <Skeleton>
        <Skeleton.Paragraph lines={4} />
      </Skeleton>
    )
  }

  return <Timeline events={data ? [...data].reverse() : []} />
}

export default CaseEvents
