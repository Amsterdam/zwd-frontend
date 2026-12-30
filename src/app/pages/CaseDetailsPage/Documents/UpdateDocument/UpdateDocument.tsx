import { useMemo } from "react"
import { Dialog, IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import { Form, FormActionButtons, TextInputField } from "app/components/forms"
import { useCaseDocumentUpdate } from "app/api/hooks"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

type CaseDocumentData = {
  name: string
}

export const UpdateDocument: React.FC<Props> = ({ record }) => {
  const dialogId = `ams-dialog-form-document-update-${record.id}`
  const { openDialog, closeDialog } = useDialog(dialogId)
  const { showToast } = useToast()
  const { mutate: updateDocument, isPending } = useCaseDocumentUpdate(
    record.case,
    record.id
  )
  // Memoized: the form is reset when it gets another object, so not on every
  // render (e.g. when saving failed).
  const defaultValues = useMemo(() => ({ name: record.name }), [record.name])

  const onSubmit = (data: CaseDocumentData) => {
    updateDocument(data, {
      // On an error the dialog stays open, with what was filled in.
      onSuccess: () => {
        closeDialog()
        showToast({ severity: "success", title: "Documentnaam opgeslagen" })
      }
    })
  }

  return (
    <>
      <IconButton
        label="Wijzig naam document"
        title="Wijzig naam document"
        svg={PencilIcon}
        onClick={openDialog}
        size="large"
      />
      <Dialog heading={`Wijzig documentnaam "${record.name}"`} id={dialogId}>
        <Form onSubmit={onSubmit} defaultValues={defaultValues}>
          <TextInputField
            name="name"
            label="Naam van het document"
            validation={{ required: true, maxLength: 100 }}
          />
          <FormActionButtons
            okText="Opslaan"
            loading={isPending}
            onCancel={Dialog.close}
            name="ACTION_BUTTONS"
          />
        </Form>
      </Dialog>
    </>
  )
}

export default UpdateDocument
