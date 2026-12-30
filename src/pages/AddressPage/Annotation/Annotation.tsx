import { useState } from "react"
import { Button, Paragraph } from "@amsterdam/design-system-react"
import { PencilIcon, PlusIcon } from "@amsterdam/design-system-react-icons"
import {
  useHomeownerAssociation,
  useUpdateHomeownerAssociation
} from "@/api/hooks"
import { SectionHeading } from "@/components"
import { useToast } from "@/components/toasts/useToast"
import { formatTextWithLineBreaks } from "@/utils/text.tsx"
import { AnnotationForm } from "./AnnotationForm"

export const Annotation: React.FC<{ hoaId: number }> = ({ hoaId }) => {
  const { data } = useHomeownerAssociation(hoaId)
  const { mutate: updateHoa, isPending } = useUpdateHomeownerAssociation(hoaId)
  const [isEditing, setIsEditing] = useState(false)
  const { showToast } = useToast()
  const annotation = data?.annotation

  const onSubmit = (text: string) => {
    const isEmpty = text.trim() === ""
    if (
      isEmpty &&
      !window.confirm("Weet je zeker dat je de aantekening wilt verwijderen?")
    ) {
      setIsEditing(false)
      return
    }
    updateHoa(
      { annotation: isEmpty ? null : text },
      {
        // On an error the form stays open, with what was filled in.
        onSuccess: () => {
          setIsEditing(false)
          showToast({
            severity: "success",
            title: isEmpty ? "Aantekening verwijderd" : "Aantekening opgeslagen"
          })
        }
      }
    )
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
              icon={annotation ? PencilIcon : PlusIcon}
              iconBefore
              onClick={() => setIsEditing(true)}
            >
              {annotation ? "Aantekeningen bewerken" : "Aantekening toevoegen"}
            </Button>
          )
        }
      />
      {isEditing ? (
        <AnnotationForm
          annotation={annotation ?? ""}
          onSubmit={onSubmit}
          onCancel={() => setIsEditing(false)}
          isPending={isPending}
        />
      ) : (
        <Paragraph>
          {annotation ? (
            formatTextWithLineBreaks(annotation)
          ) : (
            <em>Geen aantekeningen gevonden</em>
          )}
        </Paragraph>
      )}
    </>
  )
}

export default Annotation
