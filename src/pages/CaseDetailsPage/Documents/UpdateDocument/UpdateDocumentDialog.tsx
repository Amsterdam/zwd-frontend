import { useForm } from "react-hook-form"
import { TextInputControl } from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"

const MAX_LENGTH = 100

type FormValues = {
  name: string
}

type Props = {
  name: string
  onSubmit: (values: FormValues) => void
  onClose: () => void
  isPending: boolean
}

export const UpdateDocumentDialog: React.FC<Props> = ({
  name,
  onSubmit,
  onClose,
  isPending
}) => {
  const form = useForm<FormValues>({
    defaultValues: { name },
    mode: "onChange"
  })

  return (
    <FormDialog
      heading={`Wijzig documentnaam "${name}"`}
      form={form}
      onSubmit={onSubmit}
      onClose={onClose}
      isPending={isPending}
    >
      <TextInputControl<FormValues>
        name="name"
        label="Naam van het document"
        registerOptions={{
          required: "Vul een naam in.",
          maxLength: {
            value: MAX_LENGTH,
            message: `Gebruik maximaal ${MAX_LENGTH} tekens.`
          }
        }}
      />
    </FormDialog>
  )
}

export default UpdateDocumentDialog
