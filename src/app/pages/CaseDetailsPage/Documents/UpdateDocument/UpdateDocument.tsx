import { Dialog, IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import { Form, FormActionButtons, TextInputField } from "app/components/forms"
import { useCaseDocumentUpdate } from "app/state/rest"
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
  const [, { execPatch }] = useCaseDocumentUpdate(record.case, record.id)

  const onSubmit = (data: CaseDocumentData) => {
    void execPatch(data).then((response) => {
      // On an error the response is empty: the dialog stays open.
      if (!response) return
      closeDialog()
      showToast({ severity: "success", title: "Documentnaam opgeslagen" })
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
        <Form onSubmit={onSubmit} defaultValues={{ name: record.name }}>
          <TextInputField
            name="name"
            label="Naam van het document"
            validation={{ required: true, maxLength: 100 }}
          />
          <FormActionButtons
            okText="Opslaan"
            onCancel={Dialog.close}
            name="ACTION_BUTTONS"
          />
        </Form>
      </Dialog>
    </>
  )
}

export default UpdateDocument
