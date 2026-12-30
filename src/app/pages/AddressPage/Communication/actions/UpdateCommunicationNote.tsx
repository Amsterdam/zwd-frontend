import { useMemo } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import dayjs from "dayjs"
import { useToast } from "app/components/toasts/useToast"
import { useDialog } from "app/hooks"
import { CommunicationNoteDialog } from "./CommunicationNoteDialog"
import { useUpdateCommunicationNote } from "app/api/hooks"
import { FormValues } from "./types"
import { ISO_DATE_FORMAT } from "app/utils/dates"

type Props = {
  hoaId: number
  communicationNote: components["schemas"]["HomeownerAssociationCommunicationNote"]
}

export const UpdateCommunicationNote: React.FC<Props> = ({
  hoaId,
  communicationNote
}) => {
  const dialogId = `update-communication-note-${communicationNote.id}`
  const { openDialog, closeDialog } = useDialog(dialogId)
  const { showToast } = useToast()
  const { mutate: updateNote, isPending } = useUpdateCommunicationNote(
    hoaId,
    communicationNote.id
  )

  // Memoized: the form is reset when it gets another object, so only when the
  // note has changed and not on every render (e.g. when saving failed).
  const defaultValues = useMemo(
    () => ({
      date: dayjs(communicationNote.date).format(ISO_DATE_FORMAT),
      author_name: communicationNote.author_name,
      note: communicationNote.note
    }),
    [communicationNote]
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
          closeDialog()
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
        onClick={openDialog}
        size="large"
      />
      <CommunicationNoteDialog
        dialogId={dialogId}
        defaultValues={defaultValues}
        heading="Wijzig contactmelding"
        okText="Opslaan"
        onSubmit={onSubmit}
        isPending={isPending}
      />
    </>
  )
}

export default UpdateCommunicationNote
