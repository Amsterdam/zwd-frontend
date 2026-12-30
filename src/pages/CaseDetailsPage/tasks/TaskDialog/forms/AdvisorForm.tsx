import { useForm } from "react-hook-form"
import { SelectControl } from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import { useAdvisors, useUpdateAdvisor } from "@/api/hooks"
import type { TaskFormProps, TaskVariables } from "../helpers/types"

type FormValues = {
  form_add_advisor: string
}

type Props = TaskFormProps & {
  caseId: components["schemas"]["Case"]["id"]
  form: FormItem[]
  submitForm: (variables: TaskVariables) => void
}

export const AdvisorForm: React.FC<Props> = ({
  caseId,
  form: [formItem],
  submitForm,
  isPending,
  ...dialogProps
}) => {
  const { data: advisors = [] } = useAdvisors(caseId)
  const { mutateAsync: updateAdvisor, isPending: isPendingAdvisor } =
    useUpdateAdvisor(caseId)
  const form = useForm<FormValues>({
    defaultValues: { form_add_advisor: "" },
    mode: "onChange"
  })

  const onSubmit = async ({ form_add_advisor }: FormValues) => {
    const advisorId = Number(form_add_advisor)
    try {
      // Awaited, not onSuccess: that is not called once the dialog is closed,
      // and the task has to be completed after the advisor is saved.
      await updateAdvisor({ advisor: advisorId })
    } catch {
      // The toast of the API hooks says that it failed.
      return
    }
    submitForm({
      form_add_advisor: {
        value: advisors.find(({ id }) => id === advisorId)?.name
      }
    })
  }

  return (
    <FormDialog
      {...dialogProps}
      form={form}
      onSubmit={onSubmit}
      okText="Taak uitvoeren"
      isPending={isPending || isPendingAdvisor}
    >
      <SelectControl<FormValues>
        name="form_add_advisor"
        label={formItem.label}
        options={[
          { value: "", label: "Maak een keuze" },
          ...advisors.map(({ id, name }) => ({ value: `${id}`, label: name }))
        ]}
        registerOptions={{
          required: formItem.required && "Kies een adviseur."
        }}
      />
    </FormDialog>
  )
}
