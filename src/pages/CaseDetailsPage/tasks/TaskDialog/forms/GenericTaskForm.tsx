import { useForm } from "react-hook-form"
import {
  DateControl,
  SelectControl,
  TextAreaControl,
  TextInputControl
} from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import type { TaskFormProps, TaskVariables } from "../helpers/types"
import formatGenericData from "../helpers/formatGenericData"

type Props = TaskFormProps & {
  form: FormItem[]
  submitForm: (variables: TaskVariables) => void
}

const renderField = ({ type, name, label, options, required }: FormItem) => {
  switch (type) {
    case "date":
      return (
        <DateControl
          key={name}
          name={name}
          label={label}
          registerOptions={{ required: required && "Vul een datum in." }}
        />
      )
    case "select":
      return (
        <SelectControl
          key={name}
          name={name}
          label={label}
          options={[
            { value: "", label: "Maak een keuze" },
            ...(options ?? []).map((option) => ({
              value: `${option.value}`,
              label: option.label
            }))
          ]}
          registerOptions={{ required: required && "Maak een keuze." }}
        />
      )
    case "text":
      return (
        <TextAreaControl
          key={name}
          name={name}
          label={label}
          rows={4}
          registerOptions={{ required: required && "Vul dit veld in." }}
        />
      )
    case "shorttext":
      return (
        <TextInputControl
          key={name}
          name={name}
          label={label}
          size={30}
          registerOptions={{ required: required && "Vul dit veld in." }}
        />
      )
    default:
      console.warn(
        `Form item "${type}" not supported. Type must be "date", "select", "text" or "shorttext"`
      )
      return null
  }
}

/** The form of a task whose fields are described by the workflow. */
export const GenericTaskForm: React.FC<Props> = ({
  form: formItems,
  submitForm,
  ...dialogProps
}) => {
  const form = useForm<Record<string, string>>({
    defaultValues: Object.fromEntries(formItems.map(({ name }) => [name, ""])),
    mode: "onChange"
  })

  return (
    <FormDialog
      {...dialogProps}
      form={form}
      onSubmit={(data) => submitForm(formatGenericData(formItems, data))}
      okText="Taak uitvoeren"
    >
      {formItems.map(renderField)}
    </FormDialog>
  )
}
