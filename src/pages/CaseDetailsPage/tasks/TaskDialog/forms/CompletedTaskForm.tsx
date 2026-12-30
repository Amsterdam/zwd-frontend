import { useForm } from "react-hook-form"
import { CheckboxControl } from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import type { TaskFormProps, TaskVariables } from "../helpers/types"

type FormValues = {
  completed: boolean
}

type Props = TaskFormProps & {
  submitForm: (variables: TaskVariables) => void
}

export const CompletedTaskForm: React.FC<Props> = ({
  submitForm,
  ...dialogProps
}) => {
  const form = useForm<FormValues>({
    defaultValues: { completed: false },
    mode: "onChange"
  })

  return (
    <FormDialog
      {...dialogProps}
      form={form}
      onSubmit={submitForm}
      okText="Taak uitvoeren"
    >
      <CheckboxControl<FormValues>
        name="completed"
        label="Ja, deze taak is afgerond"
        registerOptions={{ required: "Vink aan dat de taak is afgerond." }}
      />
    </FormDialog>
  )
}
