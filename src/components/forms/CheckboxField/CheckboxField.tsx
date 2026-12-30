import { useId } from "react"
import type {
  FieldValues,
  RegisterOptions,
  UseFormReturn
} from "react-hook-form"
import { Field, Checkbox } from "@amsterdam/design-system-react"

type Props = {
  name: string
  id?: string
  label?: string
  validation: RegisterOptions
  formMethods?: UseFormReturn<FieldValues>
}

export const CheckboxField: React.FC<Props> = ({
  id,
  name,
  label,
  validation = {},
  formMethods = {},
  ...rest
}) => {
  const { formState, register } = formMethods as UseFormReturn<FieldValues>
  const error = formState?.errors?.[name]
  // Unique: the same field can be in several dialogs on one page.
  const uniqueId = useId()
  const hasError = !!error

  return (
    <Field>
      <Checkbox
        id={id ?? uniqueId}
        invalid={hasError}
        {...(register ? register(name, validation) : {})}
        {...rest}
      >
        {label}
      </Checkbox>
    </Field>
  )
}
