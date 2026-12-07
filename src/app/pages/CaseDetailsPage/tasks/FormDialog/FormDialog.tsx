import { Dialog } from "@amsterdam/design-system-react"
import { useFormSubmissionHandlers } from "./helpers/useFormSubmissionHandlers"
import { FormDialogContent } from "./FormDialogContent"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  dialogId: string
  task: CustomCaseUserTask
  caseId: components["schemas"]["Case"]["id"]
  closeDialog: () => void
}

export const FormDialog: React.FC<Props> = ({
  dialogId,
  task,
  caseId,
  closeDialog
}) => {
  const { loading, submitForm, submitFormFile, submitFormCaseClose } =
    useFormSubmissionHandlers(task.id.toString(), caseId)

  const { showToast } = useToast()
  const { form, name } = task

  // The task is gone from the list then, and its dialog with it.
  const onDone = (title: string) => (succeeded: boolean) => {
    if (!succeeded) return
    closeDialog()
    showToast({
      severity: "success",
      title,
      description: (
        <>
          <strong>{name}</strong> is afgerond.
        </>
      )
    })
  }
  const hasForm = form && form.length > 0
  const title = hasForm
    ? `Rond de taak "${name}" af`
    : `Is de taak "${name}" afgerond?`

  return (
    <Dialog id={dialogId} heading={title}>
      <FormDialogContent
        form={form}
        closeDialog={closeDialog}
        loading={loading}
        submitForm={(variables) => {
          void submitForm(variables).then(onDone("Taak afgerond"))
        }}
        submitFormFile={(variables) => {
          void submitFormFile(variables).then(onDone("Taak afgerond"))
        }}
        submitFormCaseClose={(variables) => {
          void submitFormCaseClose(variables).then(onDone("Zaak afgesloten"))
        }}
      />
    </Dialog>
  )
}

export default FormDialog
