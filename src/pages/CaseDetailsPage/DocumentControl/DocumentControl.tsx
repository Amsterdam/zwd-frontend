import type { FieldPath, FieldValues } from "react-hook-form"
import { FileInputControl } from "@amsterdam/ee-ads-rhf"
import { MAX_FILE_SIZE_MB, validateFileSize } from "@/utils"

const ACCEPTED_FILE_TYPES =
  "application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, text/plain, image/png, image/jpeg"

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
      validate: validateFileSize
    }}
  />
)

export default DocumentControl
