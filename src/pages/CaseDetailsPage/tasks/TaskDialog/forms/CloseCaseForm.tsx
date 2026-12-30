import { useForm } from "react-hook-form"
import { RadioControl, TextAreaControl } from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import { useCaseCloseReasons } from "@/api/hooks"
import type { CloseCaseData, TaskFormProps } from "../helpers/types"

const OTHER_REASON = "Anders, vermeld in toelichting"
const MAX_LENGTH = 1000

type FormValues = {
  reason: string
  description: string
}

type Props = TaskFormProps & {
  submitFormCaseClose: (data: CloseCaseData) => void
}

export const CloseCaseForm: React.FC<Props> = ({
  submitFormCaseClose,
  ...dialogProps
}) => {
  const { data: reasons = [] } = useCaseCloseReasons()
  const otherReason = reasons.find(({ name }) => name === OTHER_REASON)
  const form = useForm<FormValues>({
    defaultValues: { reason: "", description: "" },
    mode: "onChange",
    // A hidden field does not count: the form can be sent without it.
    shouldUnregister: true
  })

  return (
    <FormDialog
      {...dialogProps}
      form={form}
      onSubmit={({ reason, description }) =>
        submitFormCaseClose({ reason: Number(reason), description })
      }
      okText="Taak uitvoeren"
    >
      <RadioControl<FormValues>
        name="reason"
        label="Wat is de reden voor het sluiten van de zaak?"
        options={reasons.map(({ id, name }) => ({
          value: `${id}`,
          label: name
        }))}
        registerOptions={{ required: "Kies een reden." }}
      />
      <TextAreaControl<FormValues>
        name="description"
        label="Toelichting"
        rows={4}
        registerOptions={{
          required: "Vul een toelichting in.",
          maxLength: {
            value: MAX_LENGTH,
            message: `Gebruik maximaal ${MAX_LENGTH} tekens.`
          }
        }}
        shouldShow={(watch) =>
          !!otherReason && watch("reason") === `${otherReason.id}`
        }
      />
    </FormDialog>
  )
}
