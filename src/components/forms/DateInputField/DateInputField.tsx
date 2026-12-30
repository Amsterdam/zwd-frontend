import React, { useId } from "react"
import type {
  FieldValues,
  RegisterOptions,
  UseFormReturn
} from "react-hook-form"
import { Field, Label, DateInput } from "@amsterdam/design-system-react"

type Props = {
  name: string
  label?: string
  validation: RegisterOptions
  formMethods?: UseFormReturn<FieldValues>
  type?: "date" | "datetime-local"
}

export const DateInputField: React.FC<Props> = ({
  name,
  label,
  type = "date",
  formMethods = {},
  validation = {},
  ...rest
}) => {
  const { formState, register } = formMethods as UseFormReturn<FieldValues>
  const hasError = !!formState?.errors?.[name]
  // Unique: the same field can be in several dialogs on one page.
  const id = useId()

  return (
    <Field>
      <Label htmlFor={id} optional={!validation?.required}>
        {label}
      </Label>
      <DateInput
        id={id}
        aria-describedby="date"
        invalid={hasError}
        type={type}
        {...(register ? register(name, validation) : {})}
        {...rest}
      />
    </Field>
  )
}
