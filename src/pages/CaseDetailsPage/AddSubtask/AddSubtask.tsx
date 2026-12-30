import { useState } from "react"
import { useParams } from "react-router-dom"
import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useCaseProcessesStart } from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"
import SubtaskDialog, { type FormValues } from "./SubtaskDialog/SubtaskDialog"

const AddSubtask: React.FC = () => {
  const { caseId } = useParams()
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()
  const { mutate: startProcess, isPending } = useCaseProcessesStart(
    Number(caseId)
  )

  const onSubmit = (values: FormValues) =>
    startProcess(values, {
      // On an error the dialog stays open.
      onSuccess: () => {
        setIsOpen(false)
        showToast({ severity: "success", title: "Extra taak opgevoerd" })
      }
    })

  return (
    <>
      <Button
        variant="secondary"
        icon={PlusIcon}
        iconBefore
        onClick={() => setIsOpen(true)}
      >
        Extra taak opvoeren
      </Button>
      {isOpen && (
        <SubtaskDialog
          caseId={Number(caseId)}
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default AddSubtask
