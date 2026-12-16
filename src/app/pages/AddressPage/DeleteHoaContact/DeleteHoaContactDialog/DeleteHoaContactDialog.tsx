import { ConfirmationDialog } from "app/components"
import { useHomeownerAssociationContactDelete } from "app/state/rest"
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
  const [, { execDelete }] = useHomeownerAssociationContactDelete(
    hoaId,
    contact.id
  )

  const { showToast } = useToast()

  const onConfirm = () =>
    void execDelete().then((response) => {
      // On an error the response is empty: then no toast.
      if (response)
        showToast({
          severity: "success",
          title: "Contactpersoon verwijderd",
          description: (
            <>
              <strong>{contact.fullname}</strong> is verwijderd.
            </>
          )
        })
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
    />
  )
}

export default DeleteHoaContactDialog
