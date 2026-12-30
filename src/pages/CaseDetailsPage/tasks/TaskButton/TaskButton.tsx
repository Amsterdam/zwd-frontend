import { useState } from "react"
import { LinkButton } from "@/components"
import { useToast } from "@/components/toasts/useToast"
import TaskDialog from "../TaskDialog/TaskDialog"
import { useFormSubmissionHandlers } from "../TaskDialog/helpers/useFormSubmissionHandlers"

type Props = {
  task: CustomCaseUserTask
  caseId: components["schemas"]["Case"]["id"]
}

export const TaskButton: React.FC<Props> = ({ task, caseId }) => {
  const [isOpen, setIsOpen] = useState(false)
  const { showToast } = useToast()
  const { isPending, submitForm, submitFormFile, submitFormCaseClose } =
    useFormSubmissionHandlers(task.id.toString(), caseId)

  // On an error the dialog stays open, with what was filled in.
  const onDone = (title: string) => ({
    onSuccess: () => {
      setIsOpen(false)
      showToast({
        severity: "success",
        title,
        description: (
          <>
            <strong>{task.name}</strong> is afgerond.
          </>
        )
      })
    }
  })

  return (
    <>
      <LinkButton label="Taak uitvoeren" onClick={() => setIsOpen(true)} />
      {isOpen && (
        <TaskDialog
          task={task}
          caseId={caseId}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
          submitForm={(variables) =>
            submitForm(variables, onDone("Taak afgerond"))
          }
          submitFormFile={(file) =>
            submitFormFile(file, onDone("Taak afgerond"))
          }
          submitFormCaseClose={(data) =>
            submitFormCaseClose(data, onDone("Zaak afgesloten"))
          }
        />
      )}
    </>
  )
}

export default TaskButton
