import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useToast } from "@/components/toasts/useToast"
import { useDeleteCommunicationNote } from "@/api/hooks"
import { ConfirmDialog } from "@/components"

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
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()

  const onConfirm = () =>
    deleteNote(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        setIsOpen(false)
        showToast({ severity: "success", title: "Contactmelding verwijderd" })
      }
    })

  return (
    <>
      <IconButton
        label="Verwijder contactmelding"
        title="Verwijder contactmelding"
        svg={TrashBinIcon}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <ConfirmDialog
          title="Contactmelding verwijderen"
          confirmText="Verwijderen"
          onConfirm={onConfirm}
          onCancel={() => setIsOpen(false)}
          isPending={isPending}
        >
          Weet je zeker dat je de contactmelding van{" "}
          <strong>&quot;{communicationNote.author_name}&quot;</strong> wilt
          verwijderen?
        </ConfirmDialog>
      )}
    </>
  )
}

export default DeleteCommunicationNote
