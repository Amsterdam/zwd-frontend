import { useCallback, useRef } from "react"
import { Dialog } from "@amsterdam/design-system-react"
import { useParams } from "react-router-dom"
import { Form, FormActionButtons, FileInputField } from "app/components/forms"
import { useCaseDocumentUpload } from "app/state/rest"
import type { RequestError } from "app/state/rest/hooks/useRequest"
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
const getDocumentErrors = (error: RequestError): string[] => {
  const data = error.response?.data as { document?: unknown } | undefined
  return Array.isArray(data?.document) ? (data.document as string[]) : []
}

const getErrorDescription = (error: RequestError, name: string) =>
  getDocumentErrors(error).includes(MIME_TYPE_MISMATCH) ? (
    <>
      Het type bestand <strong>{name}</strong> past niet bij de extensie.
      Open het bestand en sla het opnieuw op in het juiste formaat, bijvoorbeeld
      als PDF. Upload het daarna nog een keer.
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
  // The name of the file being uploaded, for the message on an error.
  const nameRef = useRef("Onbekend")

  const onError = useCallback(
    (error: RequestError) =>
      showToast({
        severity: "error",
        title: "Document niet toegevoegd",
        description: getErrorDescription(error, nameRef.current)
      }),
    [showToast]
  )
  const [, { execPost }] = useCaseDocumentUpload(onError)

  const onSubmit = (data: CaseDocumentData) => {
    const name = data.upload[0]?.name ?? "Onbekend"
    nameRef.current = name
    const formData = new FormData()
    formData.append("case", caseId as string)
    formData.append("name", name)
    formData.append("document", data.upload[0])
    void execPost(
      formData as unknown as Partial<components["schemas"]["CaseDocument"]>
    ).then((response) => {
      // On an error the response is empty and onError shows a message: the
      // dialog stays open, so you can try again.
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
