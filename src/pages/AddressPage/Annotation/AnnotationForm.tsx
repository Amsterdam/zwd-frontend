import { useForm } from "react-hook-form"
import { TextAreaControl } from "@amsterdam/ee-ads-rhf"
import { Form } from "@/components"

type FormValues = {
  annotation: string
}

type Props = {
  /** The text to change; empty for a new one. */
  annotation: string
  onSubmit: (annotation: string) => void
  onCancel: () => void
  isPending: boolean
}

export const AnnotationForm: React.FC<Props> = ({
  annotation,
  onSubmit,
  onCancel,
  isPending
}) => {
  const form = useForm<FormValues>({ defaultValues: { annotation } })

  return (
    <Form
      form={form}
      onSubmit={(values) => onSubmit(values.annotation)}
      okText="Opslaan"
      onCancel={onCancel}
      isPending={isPending}
    >
      {/* No visible label: the heading "Aantekeningen" is right above it. */}
      <TextAreaControl<FormValues>
        name="annotation"
        aria-label="Aantekening"
        description={
          annotation
            ? "Maak het veld leeg om de aantekening te verwijderen."
            : undefined
        }
        rows={10}
        registerOptions={{
          // Emptying an annotation deletes it; an empty new one is nothing.
          validate: (value) =>
            annotation !== "" ||
            value.trim() !== "" ||
            "Vul een aantekening in."
        }}
      />
    </Form>
  )
}

export default AnnotationForm
