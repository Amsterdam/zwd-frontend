import type {
  CloseCaseData,
  TaskFormProps,
  TaskVariables
} from "./helpers/types"
import hasFormType from "./helpers/hasFormType"
import { CompletedTaskForm } from "./forms/CompletedTaskForm"
import { GenericTaskForm } from "./forms/GenericTaskForm"
import { FileTaskForm } from "./forms/FileTaskForm"
import { AdvisorForm } from "./forms/AdvisorForm"
import { CloseCaseForm } from "./forms/CloseCaseForm"

type Props = Omit<TaskFormProps, "heading"> & {
  task: CustomCaseUserTask
  caseId: components["schemas"]["Case"]["id"]
  submitForm: (variables: TaskVariables) => void
  submitFormFile: (file: File) => void
  submitFormCaseClose: (data: CloseCaseData) => void
}

/** The dialog to complete a task, with the form that belongs to the task. */
export const TaskDialog: React.FC<Props> = ({
  task: { form, name },
  caseId,
  onClose,
  isPending,
  submitForm,
  submitFormFile,
  submitFormCaseClose
}) => {
  if (!form || form.length === 0) {
    return (
      <CompletedTaskForm
        heading={`Is de taak "${name}" afgerond?`}
        onClose={onClose}
        isPending={isPending}
        submitForm={submitForm}
      />
    )
  }

  const formProps: TaskFormProps = {
    heading: `Rond de taak "${name}" af`,
    onClose,
    isPending
  }
  if (hasFormType(form, "file")) {
    return (
      <FileTaskForm
        {...formProps}
        caseId={caseId}
        form={form}
        submitForm={submitForm}
        submitFormFile={submitFormFile}
      />
    )
  }
  if (hasFormType(form, "advisor")) {
    return (
      <AdvisorForm
        {...formProps}
        caseId={caseId}
        form={form}
        submitForm={submitForm}
      />
    )
  }
  if (hasFormType(form, "close_case")) {
    return (
      <CloseCaseForm {...formProps} submitFormCaseClose={submitFormCaseClose} />
    )
  }
  return <GenericTaskForm {...formProps} form={form} submitForm={submitForm} />
}

export default TaskDialog
