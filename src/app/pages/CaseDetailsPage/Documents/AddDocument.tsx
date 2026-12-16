import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useDialog } from "app/hooks"
import UploadDialog from "./UploadDialog/UploadDialog"

const DIALOG_ID = "ams-dialog-form-document-upload"

/** The button to add a document, with its dialog. */
export const AddDocument: React.FC = () => {
  const { openDialog } = useDialog(DIALOG_ID)

  return (
    <>
      <Button
        variant="secondary"
        icon={PlusIcon}
        iconBefore
        onClick={openDialog}
      >
        Document toevoegen
      </Button>
      <UploadDialog id={DIALOG_ID} />
    </>
  )
}

export default AddDocument
