import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import dayjs from "dayjs"
import { useToast } from "@/components/toasts/useToast"
import { CommunicationNoteDialog } from "./CommunicationNoteDialog"
import { useUpdateCommunicationNote } from "@/api/hooks"
import { FormValues } from "./types"
import { ISO_DATE_FORMAT } from "@/utils/dates"

type Props = {
  hoaId: number
  communicationNote: components["schemas"]["HomeownerAssociationCommunicationNote"]
}

export const UpdateCommunicationNote: React.FC<Props> = ({
  hoaId,
  communicationNote
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()
  const { mutate: updateNote, isPending } = useUpdateCommunicationNote(
    hoaId,
    communicationNote.id
  )

  const onSubmit = (values: FormValues) => {
    updateNote(
      {
        date: dayjs(values.date).toISOString(),
        author_name: values.author_name,
        note: values.note
      },
      {
        // On an error the dialog stays open, with what was filled in.
        onSuccess: () => {
          setIsOpen(false)
          showToast({ severity: "success", title: "Contactmelding opgeslagen" })
        }
      }
    )
  }

  return (
    <>
      <IconButton
        label="Wijzig contactmelding"
        title="Wijzig contactmelding"
        svg={PencilIcon}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <CommunicationNoteDialog
          defaultValues={{
            date: dayjs(communicationNote.date).format(ISO_DATE_FORMAT),
            author_name: communicationNote.author_name,
            note: communicationNote.note
          }}
          heading="Wijzig contactmelding"
          okText="Opslaan"
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default UpdateCommunicationNote
