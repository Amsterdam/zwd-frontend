import type { FieldPath, FieldValues } from "react-hook-form"
import { FileInputControl } from "@amsterdam/ee-ads-rhf"

const ACCEPTED_FILE_TYPES =
  "application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/plain, image/png, image/jpeg"
const MAX_FILE_SIZE_MB = 100
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

type Props<T extends FieldValues> = {
  name: FieldPath<T>
  label: string
  required?: boolean
}

/** A field for one document of a case. Its value is a FileList, or null. */
export const DocumentControl = <T extends FieldValues>({
  name,
  label,
  required = false
}: Props<T>) => (
  <FileInputControl<T>
    name={name}
    label={label}
    description={`De volgende bestandstypes zijn toegestaan: PDF, Word-documenten, tekstbestanden en afbeeldingen in PNG- en JPEG-formaat. De maximale bestandsgrootte is ${MAX_FILE_SIZE_MB} MB.`}
    accept={ACCEPTED_FILE_TYPES}
    registerOptions={{
      required: required && "Kies een bestand.",
      validate: (files: FileList | null) =>
        !files?.[0] ||
        files[0].size <= MAX_FILE_SIZE_BYTES ||
        `Kies een bestand van maximaal ${MAX_FILE_SIZE_MB} MB.`
    }}
  />
)

export default DocumentControl
