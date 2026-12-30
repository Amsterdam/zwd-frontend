import { useId } from "react"
import type {
  FieldValues,
  RegisterOptions,
  UseFormReturn
} from "react-hook-form"
import {
  Field,
  Label,
  FileInput,
  Paragraph,
  ErrorMessage
} from "@amsterdam/design-system-react"

const ACCEPTED_FILE_TYPES = "text/csv"
const MAX_FILE_SIZE_MB = 100
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024
const MAX_FILE_SIZE_ERROR_MESSAGE = `De maximale bestandsgrootte mag niet groter zijn dan ${MAX_FILE_SIZE_MB} MB.`

type Props = {
  name: string
  label?: string
  validation: RegisterOptions
  formMethods?: UseFormReturn<FieldValues>
}

export const FileInputFieldCSV: React.FC<Props> = ({
  name,
  label,
  validation = {},
  formMethods = {}
}) => {
  const { formState, register } = formMethods as UseFormReturn<FieldValues>
  // Unique: the same field can be in several dialogs on one page.
  const id = useId()
  const hasError = !!formState?.errors?.[name]
  const errorMessage = formState?.errors?.[name]?.message as string

  const builtInValidators = {
    maxSize: (files: FileList | null) =>
      !files ||
      !files[0] ||
      files[0].size <= MAX_FILE_SIZE_BYTES ||
      MAX_FILE_SIZE_ERROR_MESSAGE,
    csvExtension: (files: FileList | null) => {
      if (!files || !files[0]) {
        return true // Required check is handled separately
      }
      const fileName = files[0].name.toLowerCase()
      return fileName.endsWith(".csv") || "Alleen CSV-bestanden zijn toegestaan"
    }
  }

  const mergedValidators = {
    ...builtInValidators,
    ...(validation.validate || {})
  }

  return (
    <Field invalid={hasError}>
      <Label htmlFor={id}>{label}</Label>
      <Paragraph size="small">
        Alleen CSV-bestanden zijn toegestaan (maximaal {MAX_FILE_SIZE_MB} MB).
      </Paragraph>
      <FileInput
        aria-invalid={hasError || undefined}
        id={id}
        accept={ACCEPTED_FILE_TYPES}
        {...(register
          ? register(name, {
              required: validation.required,
              validate: mergedValidators
            })
          : {})}
      />
      {hasError && <ErrorMessage>{errorMessage}</ErrorMessage>}
    </Field>
  )
}

export default FileInputFieldCSV
