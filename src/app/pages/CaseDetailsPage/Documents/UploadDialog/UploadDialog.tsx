import { Dialog } from "@amsterdam/design-system-react"
import { useParams } from "react-router-dom"
import { Form, FormActionButtons, FileInputField } from "app/components/forms"
import { useCaseDocumentUpload } from "app/state/rest"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  id: string
}

type CaseDocumentData = {
  name: string
  upload: FileList
}

export const UploadDialog: React.FC<Props> = ({ id }) => {
  const { caseId } = useParams()
  const [, { execPost }] = useCaseDocumentUpload()
  const { closeDialog } = useDialog(id)
  const { showToast } = useToast()

  const onSubmit = (data: CaseDocumentData) => {
    const formData = new FormData()
    formData.append("case", caseId as string)
    formData.append("name", data.upload[0]?.name ?? "Onbekend")
    formData.append("document", data.upload[0])
    const name = data.upload[0]?.name ?? "Onbekend"
    void execPost(
      formData as unknown as Partial<components["schemas"]["CaseDocument"]>
    ).then((response) => {
      // On an error the response is empty: the dialog stays open.
      if (!response) return
      closeDialog()
      showToast({
        severity: "success",
        title: "Document toegevoegd",
        description: (
          <>
            <strong>{name}</strong> is toegevoegd.
          </>
        )
      })
    })
  }

  return (
    <Dialog heading="Document uploaden" id={id}>
      <Form onSubmit={onSubmit}>
        <FileInputField name="upload" validation={{ required: true }} />
        <FormActionButtons
          okText="Upload"
          onCancel={Dialog.close}
          name="ACTION_BUTTONS"
        />
      </Form>
    </Dialog>
  )
}

export default UploadDialog
