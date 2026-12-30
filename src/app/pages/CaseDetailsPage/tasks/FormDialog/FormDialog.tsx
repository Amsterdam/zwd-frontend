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

  // On an error the dialog stays open, with what was filled in.
  const onDone = (title: string) => () => {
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
          submitForm(variables, { onSuccess: onDone("Taak afgerond") })
        }}
        submitFormFile={(variables) => {
          submitFormFile(variables, { onSuccess: onDone("Taak afgerond") })
        }}
        submitFormCaseClose={(variables) => {
          submitFormCaseClose(variables, {
            onSuccess: onDone("Zaak afgesloten")
          })
        }}
      />
    </Dialog>
  )
}

export default FormDialog
