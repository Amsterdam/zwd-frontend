import { useState } from "react"
import dayjs from "dayjs"
import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useToast } from "app/components/toasts/useToast"
import { useDialog, useUserFullName } from "app/hooks"
import { CommunicationNoteDialog } from "./CommunicationNoteDialog"
import { ISO_DATE_FORMAT } from "app/utils/dates"
import { useCreateCommunicationNote } from "app/api/hooks"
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
  const dialogId = "create-communication-note"
  const { openDialog, closeDialog } = useDialog(dialogId)
  const userFullName = useUserFullName()
  const { showToast } = useToast()
  const { mutate: createNote, isPending } = useCreateCommunicationNote(hoaId)

  // In the state: the form is reset when it gets another object, so only after
  // a note is added and not on every render (e.g. when adding it failed).
  const [defaultValues, setDefaultValues] = useState(() =>
    getDefaultValues(userFullName)
  )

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
          closeDialog()
          setDefaultValues(getDefaultValues(userFullName))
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
        onClick={openDialog}
      >
        Contactmelding toevoegen
      </Button>
      <CommunicationNoteDialog
        dialogId={dialogId}
        defaultValues={defaultValues}
        heading="Nieuwe contactmelding"
        okText="Toevoegen"
        onSubmit={onSubmit}
        isPending={isPending}
      />
    </>
  )
}

export default CreateCommunicationNote
