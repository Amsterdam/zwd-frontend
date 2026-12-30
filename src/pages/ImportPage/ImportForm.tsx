import { useForm } from "react-hook-form"
import { ErrorMessage } from "@amsterdam/design-system-react"
import { FileInputControl } from "@amsterdam/ee-ads-rhf"
import { Form } from "@/components"
import { useUserFullName } from "@/hooks"
import { MAX_FILE_SIZE_MB, validateCsvFile, validateFileSize } from "@/utils"
import type { ImportFormData, ImportTypeConfig } from "./config/importTypes"

type Props = {
  config: ImportTypeConfig
  onSubmit: (formData: FormData) => void
  onCancel: () => void
  isPending: boolean
  /** What went wrong with the import. */
  error: string | null
}

export const ImportForm: React.FC<Props> = ({
  config: { FormFieldsComponent, buildFormData },
  onSubmit,
  onCancel,
  isPending,
  error
}) => {
  const userFullName = useUserFullName()
  const form = useForm<ImportFormData>({
    defaultValues: {
      file: null,
      date: "",
      author_name: userFullName ?? "",
      description: ""
    }
  })

  return (
    <Form
      form={form}
      onSubmit={(data) =>
        data.file && onSubmit(buildFormData(data, data.file[0]))
      }
      okText="Importeren"
      onCancel={onCancel}
      isPending={isPending}
    >
      <FileInputControl<ImportFormData>
        name="file"
        label="Welk bestand wil je importeren?"
        description={`Alleen CSV-bestanden zijn toegestaan (maximaal ${MAX_FILE_SIZE_MB} MB).`}
        accept="text/csv"
        registerOptions={{
          required: "Kies een bestand.",
          validate: { type: validateCsvFile, size: validateFileSize }
        }}
      />
      {FormFieldsComponent && <FormFieldsComponent />}
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </Form>
  )
}

export default ImportForm
