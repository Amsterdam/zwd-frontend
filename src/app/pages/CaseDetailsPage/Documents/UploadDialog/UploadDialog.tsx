import { Dialog } from "@amsterdam/design-system-react"
import { useParams } from "react-router-dom"
import { Form, FormActionButtons, FileInputField } from "app/components/forms"
import { useCaseDocumentUpload } from "app/api/hooks"
import { normalizeApiError } from "app/api/utils/normalizeApiError"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  id: string
}

type CaseDocumentData = {
  name: string
  upload: FileList
}

// What the backend says when the content of a file does not match its
// extension (such as a renamed file).
const MIME_TYPE_MISMATCH = "MIME-type does not match file extension"

/** The messages of the backend about the document, if there are any. */
const getDocumentErrors = (error: unknown): string[] => {
  const { document } = normalizeApiError(error) as { document?: unknown }
  return Array.isArray(document) ? (document as string[]) : []
}

const getErrorDescription = (error: unknown, name: string) =>
  getDocumentErrors(error).includes(MIME_TYPE_MISMATCH) ? (
    <>
      Het type bestand <strong>{name}</strong> past niet bij de extensie. Open
      het bestand en sla het opnieuw op in het juiste formaat, bijvoorbeeld als
      PDF. Upload het daarna nog een keer.
    </>
  ) : (
    <>
      Er ging iets mis bij het uploaden van <strong>{name}</strong>. Probeer het
      nog een keer.
    </>
  )

export const UploadDialog: React.FC<Props> = ({ id }) => {
  const { caseId } = useParams()
  const { closeDialog } = useDialog(id)
  const { showToast } = useToast()
  const { mutate: uploadDocument, isPending } = useCaseDocumentUpload(
    Number(caseId)
  )

  const onSubmit = (data: CaseDocumentData) => {
    const name = data.upload[0]?.name ?? "Onbekend"
    const formData = new FormData()
    formData.append("case", caseId as string)
    formData.append("name", name)
    formData.append("document", data.upload[0])
    uploadDocument(formData, {
      onSuccess: () => {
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
      },
      // The dialog stays open, so you can try again.
      onError: (error) =>
        showToast({
          severity: "error",
          title: "Document niet toegevoegd",
          description: getErrorDescription(error, name)
        })
    })
  }

  return (
    <Dialog heading="Document uploaden" id={id}>
      <Form onSubmit={onSubmit}>
        <FileInputField name="upload" validation={{ required: true }} />
        <FormActionButtons
          okText="Upload"
          loading={isPending}
          onCancel={Dialog.close}
          name="ACTION_BUTTONS"
        />
      </Form>
    </Dialog>
  )
}

export default UploadDialog
