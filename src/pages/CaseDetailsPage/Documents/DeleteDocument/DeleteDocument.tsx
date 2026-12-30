import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useCaseDocumentDelete } from "@/api/hooks"
import { ConfirmDialog } from "@/components"
import { useToast } from "@/components/toasts/useToast"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

export const DeleteDocument: React.FC<Props> = ({ record }) => {
  const { mutate: deleteDocument, isPending } = useCaseDocumentDelete(
    record.case,
    record.id
  )
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()

  const onConfirm = () =>
    deleteDocument(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        setIsOpen(false)
        showToast({
          severity: "success",
          title: "Document verwijderd",
          description: (
            <>
              <strong>{record.name}</strong> is verwijderd.
            </>
          )
        })
      }
    })

  return (
    <>
      <IconButton
        label="Verwijder document"
        title="Verwijder document"
        svg={TrashBinIcon}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <ConfirmDialog
          title="Document verwijderen"
          confirmText="Verwijderen"
          onConfirm={onConfirm}
          onCancel={() => setIsOpen(false)}
          isPending={isPending}
        >
          Weet je zeker dat je het document{" "}
          <strong>&quot;{record.name}&quot;</strong> wilt verwijderen?
        </ConfirmDialog>
      )}
    </>
  )
}

export default DeleteDocument
