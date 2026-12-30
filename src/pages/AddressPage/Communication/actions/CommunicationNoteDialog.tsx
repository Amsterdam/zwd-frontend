import { useForm } from "react-hook-form"
import {
  DateControl,
  TextAreaControl,
  TextInputControl
} from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import type { FormValues } from "./types"

type Props = {
  defaultValues: FormValues
  heading: string
  onSubmit: (values: FormValues) => void
  onClose: () => void
  okText: string
  isPending: boolean
}

export const CommunicationNoteDialog: React.FC<Props> = ({
  defaultValues,
  heading,
  onSubmit,
  onClose,
  okText,
  isPending
}) => {
  const form = useForm<FormValues>({ defaultValues, mode: "onChange" })

  return (
    <FormDialog
      heading={heading}
      form={form}
      onSubmit={onSubmit}
      onClose={onClose}
      okText={okText}
      isPending={isPending}
    >
      <DateControl<FormValues>
        name="date"
        label="Datum"
        registerOptions={{ required: "Vul een datum in." }}
      />
      <TextInputControl<FormValues>
        name="author_name"
        label="Naam"
        registerOptions={{ required: "Vul een naam in." }}
      />
      <TextAreaControl<FormValues>
        name="note"
        label="Notitie"
        registerOptions={{ required: "Vul een notitie in." }}
      />
    </FormDialog>
  )
}

export default CommunicationNoteDialog
