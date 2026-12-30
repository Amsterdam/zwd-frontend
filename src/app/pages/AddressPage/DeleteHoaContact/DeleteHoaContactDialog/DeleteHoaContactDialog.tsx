import { ConfirmationDialog } from "app/components"
import { useDeleteContact } from "app/api/hooks"
import { useDialog } from "app/hooks"
import { useToast } from "app/components/toasts/useToast"

type Contact = components["schemas"]["Contact"]

type Props = {
  dialogId: string
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
  contact: Contact
}

export const DeleteHoaContactDialog: React.FC<Props> = ({
  dialogId,
  hoaId,
  contact
}) => {
  const { mutate: deleteContact, isPending } = useDeleteContact(
    hoaId,
    contact.id
  )
  const { closeDialog } = useDialog(dialogId)
  const { showToast } = useToast()

  const onConfirm = () =>
    deleteContact(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        closeDialog()
        showToast({
          severity: "success",
          title: "Contactpersoon verwijderd",
          description: (
            <>
              <strong>{contact.fullname}</strong> is verwijderd.
            </>
          )
        })
      }
    })

  return (
    <ConfirmationDialog
      id={dialogId}
      title="Contactpersoon verwijderen"
      content={
        <span>
          Weet je zeker dat je contactpersoon{" "}
          <strong>{contact.fullname}</strong> wilt verwijderen?
        </span>
      }
      onOk={onConfirm}
      onOkText="Verwijderen"
      isPending={isPending}
    />
  )
}

export default DeleteHoaContactDialog
