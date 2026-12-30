import React, { useId } from "react"
import type {
  FieldValues,
  RegisterOptions,
  UseFormReturn
} from "react-hook-form"
import { Field, Label, TextArea } from "@amsterdam/design-system-react"

type Props = {
  name: string
  label?: string
  validation: RegisterOptions
  formMethods?: UseFormReturn<FieldValues>
  shouldShow?: (formValues: FieldValues) => boolean
  rows?: number
}

export const TextAreaField: React.FC<Props> = ({
  name,
  label,
  validation = {},
  formMethods = {},
  shouldShow,
  rows = 4,
  ...rest
}) => {
  const { formState, register, watch } =
    formMethods as UseFormReturn<FieldValues>
  const hasError = !!formState?.errors?.[name]
  // Unique: the same field can be in several dialogs on one page.
  const id = useId()
  const formValues = watch()
  const isVisible = shouldShow ? shouldShow(formValues) : true

  if (!isVisible) {
    return null
  }

  return (
    <Field>
      <Label htmlFor={id} optional={!validation?.required}>
        {label}
      </Label>
      <TextArea
        id={id}
        rows={rows}
        invalid={hasError}
        resize="vertical"
        {...(register ? register(name, validation) : {})}
        {...rest}
      />
    </Field>
  )
}
