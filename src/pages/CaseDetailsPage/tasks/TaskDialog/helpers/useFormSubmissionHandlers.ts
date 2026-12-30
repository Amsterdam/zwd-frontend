import {
  useCaseClose,
  useTaskComplete,
  useTaskCompleteFileUpload
} from "@/api/hooks"
import type { CloseCaseData, TaskVariables } from "./types"

type Options = { onSuccess: () => void }

export const useFormSubmissionHandlers = (
  taskId: string,
  caseId: components["schemas"]["Case"]["id"]
) => {
  const completeTask = useTaskComplete(caseId)
  const completeFileTask = useTaskCompleteFileUpload(caseId)
  const closeCase = useCaseClose(caseId)

  const submitForm = (variables: TaskVariables, options: Options) =>
    completeTask.mutate(
      { case_user_task_id: taskId, case: caseId, variables },
      options
    )

  const submitFormFile = (file: File, options: Options) => {
    const formData = new FormData()
    formData.append("case", caseId.toString())
    formData.append("name", file.name)
    formData.append("document", file)
    formData.append("case_user_task_id", taskId)
    completeFileTask.mutate(formData, options)
  }

  const submitFormCaseClose = (data: CloseCaseData, options: Options) =>
    closeCase.mutate(
      { ...data, case_user_task_id: taskId, case: caseId },
      options
    )

  return {
    isPending:
      completeTask.isPending ||
      completeFileTask.isPending ||
      closeCase.isPending,
    submitForm,
    submitFormFile,
    submitFormCaseClose
  }
}
