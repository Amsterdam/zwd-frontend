import { useForm } from "react-hook-form"
import { FormDialog } from "@/components"
import DocumentControl from "../../DocumentControl/DocumentControl"

type FormValues = {
  upload: FileList | null
}

type Props = {
  onSubmit: (file: File) => void
  onClose: () => void
  isPending: boolean
}

export const UploadDialog: React.FC<Props> = ({
  onSubmit,
  onClose,
  isPending
}) => {
  const form = useForm<FormValues>({
    defaultValues: { upload: null },
    mode: "onChange"
  })

  return (
    <FormDialog
      heading="Document toevoegen"
      form={form}
      onSubmit={({ upload }) => upload && onSubmit(upload[0])}
      onClose={onClose}
      okText="Toevoegen"
      isPending={isPending}
    >
      <DocumentControl<FormValues>
        name="upload"
        label="Welk document wil je toevoegen?"
        required
      />
    </FormDialog>
  )
}

export default UploadDialog
