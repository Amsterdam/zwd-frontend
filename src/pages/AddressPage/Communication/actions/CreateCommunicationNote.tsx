import { useState } from "react"
import dayjs from "dayjs"
import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useToast } from "@/components/toasts/useToast"
import { useUserFullName } from "@/hooks"
import { CommunicationNoteDialog } from "./CommunicationNoteDialog"
import { ISO_DATE_FORMAT } from "@/utils/dates"
import { useCreateCommunicationNote } from "@/api/hooks"
import type { FormValues } from "./types"

const getDefaultValues = (authorName = ""): FormValues => ({
  date: dayjs().format(ISO_DATE_FORMAT),
  author_name: authorName,
  note: ""
})

type CreateCommunicationNoteProps = {
  hoaId: number
}

export const CreateCommunicationNote: React.FC<
  CreateCommunicationNoteProps
> = ({ hoaId }) => {
  const [isOpen, setIsOpen] = useState(false)
  const userFullName = useUserFullName()
  const { showToast } = useToast()
  const { mutate: createNote, isPending } = useCreateCommunicationNote(hoaId)

  const onSubmit = (values: FormValues) => {
    createNote(
      {
        date: dayjs(values.date).toISOString(),
        author_name: values.author_name,
        note: values.note
      },
      {
        // On an error the dialog stays open, with what was filled in.
        onSuccess: () => {
          setIsOpen(false)
          showToast({ severity: "success", title: "Contactmelding toegevoegd" })
        }
      }
    )
  }

  return (
    <>
      <Button
        variant="secondary"
        icon={PlusIcon}
        iconBefore
        onClick={() => setIsOpen(true)}
      >
        Contactmelding toevoegen
      </Button>
      {isOpen && (
        <CommunicationNoteDialog
          defaultValues={getDefaultValues(userFullName)}
          heading="Nieuwe contactmelding"
          okText="Toevoegen"
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default CreateCommunicationNote
