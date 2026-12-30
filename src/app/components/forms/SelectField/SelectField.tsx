import { useId } from "react"
import type {
  FieldValues,
  RegisterOptions,
  UseFormReturn
} from "react-hook-form"
import { Field, Label, Select } from "@amsterdam/design-system-react"

export type Option = { value: string | number; label: string }

type Props = {
  id?: string
  name: string
  label?: string
  options?: Option[]
  hasDefaultOption?: boolean
  validation: RegisterOptions
  formMethods?: UseFormReturn<FieldValues>
}

export const SelectField: React.FC<Props> = ({
  id,
  name,
  label,
  options,
  hasDefaultOption = false,
  validation = {},
  formMethods = {},
  ...rest
}) => {
  const { formState, register } = formMethods as UseFormReturn<FieldValues>
  const error = formState?.errors?.[name]
  // Unique: the same field can be in several dialogs on one page.
  const uniqueId = useId()
  const fieldId = id ?? uniqueId
  const hasError = !!error

  return (
    <Field>
      <Label htmlFor={fieldId}>{label}</Label>
      <Select
        id={fieldId}
        invalid={hasError}
        {...(register ? register(name, validation) : {})}
        {...rest}
      >
        {hasDefaultOption && (
          <Select.Option key="default_option" value="">
            Maak een keuze
          </Select.Option>
        )}
        {options?.map((option) => (
          <Select.Option key={option.value} value={option.value}>
            {option.label}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}
