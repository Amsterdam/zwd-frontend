import { useForm } from "react-hook-form"
import { SelectControl } from "@amsterdam/ee-ads-rhf"
import { useCaseProcesses } from "@/api/hooks"
import { FormDialog } from "@/components"

export type FormValues = {
  workflow_option_id: string
}

type Props = {
  caseId: components["schemas"]["Case"]["id"]
  onSubmit: (values: FormValues) => void
  onClose: () => void
  isPending: boolean
}

export const SubtaskDialog: React.FC<Props> = ({
  caseId,
  onSubmit,
  onClose,
  isPending
}) => {
  const { data: processes = [] } = useCaseProcesses(caseId)
  const form = useForm<FormValues>({
    defaultValues: { workflow_option_id: "" },
    mode: "onChange"
  })

  return (
    <FormDialog
      heading="Extra taak opvoeren"
      form={form}
      onSubmit={onSubmit}
      onClose={onClose}
      okText="Extra taak opvoeren"
      isPending={isPending}
    >
      <SelectControl<FormValues>
        name="workflow_option_id"
        label="Selecteer een taak"
        options={[
          { value: "", label: "Maak een keuze" },
          ...processes.map(({ id, name }) => ({ value: `${id}`, label: name }))
        ]}
        registerOptions={{ required: "Kies een taak." }}
      />
    </FormDialog>
  )
}

export default SubtaskDialog
