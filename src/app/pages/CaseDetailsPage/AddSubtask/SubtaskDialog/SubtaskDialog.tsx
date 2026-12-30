import { Dialog } from "@amsterdam/design-system-react"
import { useParams } from "react-router-dom"
import { Form, FormActionButtons, SelectField } from "app/components/forms"
import { useCaseProcesses, useCaseProcessesStart } from "app/api/hooks"
import { useMemo } from "react"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Props = {
  id: string
}

type Value = boolean | string | object
type FormData = Record<string, Value>

type Option = {
  value: string
  label: string
}

export const SubtaskDialog: React.FC<Props> = ({ id }) => {
  const { caseId } = useParams()
  const { data } = useCaseProcesses(Number(caseId))
  const { mutate: startProcess, isPending } = useCaseProcessesStart(
    Number(caseId)
  )

  const options: Option[] = useMemo(() => {
    if (!data) return []
    return data.map(({ id, name }) => ({ value: `${id}`, label: name }))
  }, [data])

  const { closeDialog } = useDialog(id)
  const { showToast } = useToast()

  const onSubmit = (variables: FormData) => {
    startProcess(variables, {
      // On an error the dialog stays open.
      onSuccess: () => {
        closeDialog()
        showToast({ severity: "success", title: "Extra taak opgevoerd" })
      }
    })
  }

  return (
    <Dialog heading="Extra taak opvoeren" id={id}>
      <Form onSubmit={onSubmit}>
        <SelectField
          name="workflow_option_id"
          label="Selecteer een taak"
          options={options}
          hasDefaultOption
          validation={{ required: true }}
        />
        <FormActionButtons
          okText="Extra taak opvoeren"
          loading={isPending}
          onCancel={Dialog.close}
          name="ACTION_BUTTONS"
        />
      </Form>
    </Dialog>
  )
}

export default SubtaskDialog
