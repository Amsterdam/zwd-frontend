import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Paragraph } from "@amsterdam/design-system-react"
import { FormDialog } from "@/components"
import { useCase } from "@/api/hooks"
import DocumentControl from "../../../DocumentControl/DocumentControl"
import type { TaskFormProps, TaskVariables } from "../helpers/types"

type FormValues = {
  upload: FileList | null
}

type Props = TaskFormProps & {
  caseId: components["schemas"]["Case"]["id"]
  form: FormItem[]
  submitForm: (variables: TaskVariables) => void
  submitFormFile: (file: File) => void
}

export const FileTaskForm: React.FC<Props> = ({
  caseId,
  form: [formItem],
  submitForm,
  submitFormFile,
  ...dialogProps
}) => {
  /*
   * The 'caseData' is required for legacy_id.
   * If the case has been migrated, the file is no longer required.
   * The task can be completed with the generic task complete endpoint.
   */
  const { data: caseData } = useCase(caseId)
  const isMigrated = !!caseData?.legacy_id
  const form = useForm<FormValues>({
    defaultValues: { upload: null },
    mode: "onChange"
  })

  // The form does not check itself again when a file is no longer required.
  const { trigger } = form
  useEffect(() => {
    if (isMigrated) void trigger()
  }, [isMigrated, trigger])

  const onSubmit = ({ upload }: FormValues) => {
    if (upload?.[0]) {
      submitFormFile(upload[0])
    } else {
      submitForm({ completed: true })
    }
  }

  return (
    <FormDialog
      {...dialogProps}
      form={form}
      onSubmit={onSubmit}
      okText="Taak uitvoeren"
    >
      {isMigrated && (
        <Paragraph>
          <strong>
            Let op: Dit betreft een gemigreerde zaak, waardoor het uploaden van
            een bestand niet verplicht is. Klik direct op &quot;Taak
            uitvoeren&quot; als het bestand al aan de zaak is toegevoegd.
          </strong>
        </Paragraph>
      )}
      <DocumentControl<FormValues>
        name="upload"
        label={formItem.label}
        required={!isMigrated && formItem.required}
      />
    </FormDialog>
  )
}
