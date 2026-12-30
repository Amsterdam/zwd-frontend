import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useCaseDocumentDelete } from "app/api/hooks"
import { ConfirmationDialog } from "app/components"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

export const DeleteDocument: React.FC<Props> = ({ record }) => {
  const { mutate: deleteDocument, isPending } = useCaseDocumentDelete(
    record.case,
    record.id
  )
  const dialogId = `confirmation-dialog-${record.id}`
  const { openDialog, closeDialog } = useDialog(dialogId)

  const { showToast } = useToast()

  const onConfirm = () =>
    deleteDocument(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        closeDialog()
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
        onClick={openDialog}
        size="large"
      />
      <ConfirmationDialog
        id={dialogId}
        title="Document verwijderen"
        content={
          <span>
            Weet je zeker dat je het document{" "}
            <strong>&quot;{record.name}&quot;</strong> wilt verwijderen?
          </span>
        }
        onOk={onConfirm}
        onOkText="Verwijderen"
        isPending={isPending}
      />
    </>
  )
}

export default DeleteDocument
