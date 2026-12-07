import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useCaseDocumentDelete } from "app/state/rest"
import { ConfirmationDialog } from "app/components"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

export const DeleteDocument: React.FC<Props> = ({ record }) => {
  const [, { execDelete }] = useCaseDocumentDelete(record.case, record.id)
  const dialogId = `confirmation-dialog-${record.id}`
  const { openDialog } = useDialog(dialogId)

  const { showToast } = useToast()

  const deleteDocument = () =>
    void execDelete().then((response) => {
      // On an error the response is empty: then no toast.
      if (response)
        showToast({
          severity: "success",
          title: "Document verwijderd",
          description: (
            <>
              <strong>{record.name}</strong> is verwijderd.
            </>
          )
        })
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
        onOk={deleteDocument}
        onOkText="Verwijderen"
      />
    </>
  )
}

export default DeleteDocument
