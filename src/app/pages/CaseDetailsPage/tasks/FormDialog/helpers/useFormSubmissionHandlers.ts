import {
  useCaseClose,
  useTaskComplete,
  useTaskCompleteFileUpload
} from "app/api/hooks"
import { ComletedTaskFormData } from "../forms/CompletedTaskForm"
import type { GenericTaskFormData } from "./types"

type Options = { onSuccess: () => void }

export const useFormSubmissionHandlers = (
  taskId: string,
  caseId: components["schemas"]["Case"]["id"]
) => {
  const completeTask = useTaskComplete(caseId)
  const completeFileTask = useTaskCompleteFileUpload(caseId)
  const closeCase = useCaseClose(caseId)

  const submitForm = (
    variables: ComletedTaskFormData | GenericTaskFormData,
    options: Options
  ) =>
    completeTask.mutate(
      { case_user_task_id: taskId, case: caseId, variables },
      options
    )

  const submitFormFile = (
    variables: { name?: string; upload: FileList },
    options: Options
  ) => {
    const formData = new FormData()
    formData.append("case", caseId.toString())
    formData.append("name", variables?.name ?? variables.upload[0]?.name)
    formData.append("document", variables.upload[0])
    formData.append("case_user_task_id", taskId)
    completeFileTask.mutate(formData, options)
  }

  const submitFormCaseClose = (
    variables: Pick<
      components["schemas"]["CaseClose"],
      "reason" | "description"
    >,
    options: Options
  ) =>
    closeCase.mutate(
      { ...variables, case_user_task_id: taskId, case: caseId },
      options
    )

  return {
    loading:
      completeTask.isPending ||
      completeFileTask.isPending ||
      closeCase.isPending,
    submitForm,
    submitFormFile,
    submitFormCaseClose
  }
}
