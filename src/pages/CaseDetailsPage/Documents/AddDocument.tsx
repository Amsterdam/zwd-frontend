import { useState } from "react"
import { useParams } from "react-router-dom"
import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useCaseDocumentUpload } from "@/api/hooks"
import { normalizeApiError } from "@/api/utils/normalizeApiError"
import { useToast } from "@/components/toasts/useToast"
import UploadDialog from "./UploadDialog/UploadDialog"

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

/** The button to add a document, with its dialog. */
export const AddDocument: React.FC = () => {
  const { caseId } = useParams()
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()
  const { mutate: uploadDocument, isPending } = useCaseDocumentUpload(
    Number(caseId)
  )

  const onSubmit = (file: File) => {
    const formData = new FormData()
    formData.append("case", caseId as string)
    formData.append("name", file.name)
    formData.append("document", file)
    uploadDocument(formData, {
      onSuccess: () => {
        setIsOpen(false)
        showToast({
          severity: "success",
          title: "Document toegevoegd",
          description: (
            <>
              <strong>{file.name}</strong> is toegevoegd.
            </>
          )
        })
      },
      // The dialog stays open, so you can try again.
      onError: (error) =>
        showToast({
          severity: "error",
          title: "Document niet toegevoegd",
          description: getErrorDescription(error, file.name)
        })
    })
  }

  return (
    <>
      <Button
        variant="secondary"
        icon={PlusIcon}
        iconBefore
        onClick={() => setIsOpen(true)}
      >
        Document toevoegen
      </Button>
      {isOpen && (
        <UploadDialog
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default AddDocument
