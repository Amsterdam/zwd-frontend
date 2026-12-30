import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"
import { useDeleteCommunicationNote } from "app/api/hooks"
import { ConfirmationDialog } from "app/components"

type Props = {
  hoaId: number
  communicationNote: components["schemas"]["HomeownerAssociationCommunicationNote"]
}

export const DeleteCommunicationNote: React.FC<Props> = ({
  hoaId,
  communicationNote
}) => {
  const { mutate: deleteNote, isPending } = useDeleteCommunicationNote(
    hoaId,
    communicationNote.id
  )
  const dialogId = `delete-communication-note-${communicationNote.id}`
  const { openDialog, closeDialog } = useDialog(dialogId)

  const { showToast } = useToast()

  const onConfirm = () =>
    deleteNote(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        closeDialog()
        showToast({ severity: "success", title: "Contactmelding verwijderd" })
      }
    })

  return (
    <>
      <IconButton
        label="Verwijder contactmelding"
        title="Verwijder contactmelding"
        svg={TrashBinIcon}
        onClick={openDialog}
        size="large"
      />
      <ConfirmationDialog
        id={dialogId}
        title="Contactmelding verwijderen"
        content={
          <span>
            Weet je zeker dat je de contactmelding van{" "}
            <strong>&quot;{communicationNote.author_name}&quot;</strong> wilt
            verwijderen?
          </span>
        }
        onOk={onConfirm}
        onOkText="Verwijderen"
        isPending={isPending}
      />
    </>
  )
}

export default DeleteCommunicationNote
