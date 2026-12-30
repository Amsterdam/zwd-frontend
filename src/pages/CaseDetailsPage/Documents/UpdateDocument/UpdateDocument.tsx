import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import { useCaseDocumentUpdate } from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"
import UpdateDocumentDialog from "./UpdateDocumentDialog"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

export const UpdateDocument: React.FC<Props> = ({ record }) => {
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()
  const { mutate: updateDocument, isPending } = useCaseDocumentUpdate(
    record.case,
    record.id
  )

  const onSubmit = (data: { name: string }) =>
    updateDocument(data, {
      // On an error the dialog stays open, with what was filled in.
      onSuccess: () => {
        setIsOpen(false)
        showToast({ severity: "success", title: "Documentnaam opgeslagen" })
      }
    })

  return (
    <>
      <IconButton
        label="Wijzig naam document"
        title="Wijzig naam document"
        svg={PencilIcon}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <UpdateDocumentDialog
          name={record.name}
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default UpdateDocument
