import { useCommunicationNotes } from "app/state/rest"
import { SectionHeading } from "app/components"
import { CreateCommunicationNote } from "./actions/CreateCommunicationNote"
import { CommunicationNotesTable } from "./CommunicationNotesTable/CommunicationNotesTable"

type CommunicationProps = {
  hoaId: number
}

const Communication: React.FC<CommunicationProps> = ({ hoaId }) => {
  // The same request as the table's: it comes from the cache.
  const [notes] = useCommunicationNotes(hoaId)

  return (
    <>
      <SectionHeading
        title={`Contactmeldingen${Array.isArray(notes) ? ` (${notes.length})` : ""}`}
        action={<CreateCommunicationNote hoaId={hoaId} />}
      />
      <CommunicationNotesTable hoaId={hoaId} />
    </>
  )
}

export default Communication
