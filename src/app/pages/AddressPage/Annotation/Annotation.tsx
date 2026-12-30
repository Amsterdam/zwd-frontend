import { useMemo, useState } from "react"
import { Button, Paragraph } from "@amsterdam/design-system-react"
import {
  useHomeownerAssociation,
  useUpdateHomeownerAssociation
} from "app/api/hooks"
import {
  SectionHeading,
  TextAreaField,
  FormActionButtons,
  Form
} from "app/components"
import { PencilIcon, PlusIcon } from "@amsterdam/design-system-react-icons"
import { formatTextWithLineBreaks } from "app/utils/text.tsx"
import { useToast } from "app/components/toasts/useToast"

type FormValues = {
  annotation: components["schemas"]["HomeownerAssociation"]["annotation"]
}

export const Annotation: React.FC<{ hoaId: number }> = ({ hoaId }) => {
  const { data } = useHomeownerAssociation(hoaId)
  const { mutate: updateHoa, isPending } = useUpdateHomeownerAssociation(hoaId)
  const [isEditing, setIsEditing] = useState(false)
  const { showToast } = useToast()

  const hasAnnotation = useMemo(
    () =>
      data?.annotation?.length &&
      data?.annotation?.length > 0 &&
      data?.annotation,
    [data?.annotation]
  )

  // Memoized: the form is reset when it gets another object, so not on every
  // render (e.g. when saving failed).
  const defaultValues = useMemo(
    () => ({ annotation: data?.annotation }),
    [data?.annotation]
  )

  const onSubmit = (values: FormValues) => {
    if (values.annotation?.trim().length === 0) {
      const confirm = window.confirm(
        "Weet je zeker dat je de aantekening wilt verwijderen?"
      )
      if (confirm) {
        values.annotation = null
      } else {
        setIsEditing(false)
        return
      }
    }
    updateHoa(values, {
      // On an error the form stays open, with what was filled in.
      onSuccess: () => {
        setIsEditing(false)
        showToast({
          severity: "success",
          title:
            values.annotation === null
              ? "Aantekening verwijderd"
              : "Aantekening opgeslagen"
        })
      }
    })
  }

  const toggleEdit = () => {
    setIsEditing(!isEditing)
  }

  return (
    <>
      <SectionHeading
        title="Aantekeningen"
        // While editing, the form has its own buttons.
        action={
          !isEditing && (
            <Button
              variant="secondary"
              icon={hasAnnotation ? PencilIcon : PlusIcon}
              iconBefore
              onClick={toggleEdit}
            >
              {hasAnnotation
                ? "Aantekeningen bewerken"
                : "Aantekening toevoegen"}
            </Button>
          )
        }
      />
      {isEditing ? (
        <Form<FormValues>
          defaultValues={defaultValues}
          onSubmit={onSubmit}
          formGrid={{ narrow: 4, medium: 8, wide: 12 }}
        >
          <TextAreaField
            name="annotation"
            label={
              hasAnnotation ? "Aantekening bewerken" : "Aantekening toevoegen"
            }
            validation={{ required: false }}
            rows={10}
          />
          <FormActionButtons
            name="actions"
            okText="Opslaan"
            cancelText="Annuleren"
            loading={isPending}
            onCancel={toggleEdit}
          />
        </Form>
      ) : (
        <Paragraph>
          {hasAnnotation ? (
            formatTextWithLineBreaks(data?.annotation)
          ) : (
            <em>Geen aantekeningen gevonden</em>
          )}
        </Paragraph>
      )}
    </>
  )
}

export default Annotation
