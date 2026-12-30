import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { TrashBinIcon } from "@amsterdam/design-system-react-icons"
import { useDeleteContact } from "@/api/hooks"
import { ConfirmDialog } from "@/components"
import { useToast } from "@/components/toasts/useToast"

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
  contact: components["schemas"]["Contact"]
  label: string
}

export const DeleteHoaContact: React.FC<Props> = ({
  hoaId,
  contact,
  label
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const { mutate: deleteContact, isPending } = useDeleteContact(
    hoaId,
    contact.id
  )
  const { showToast } = useToast()

  const onConfirm = () =>
    deleteContact(undefined, {
      // On an error the dialog stays open.
      onSuccess: () => {
        setIsOpen(false)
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
    <>
      <IconButton
        svg={TrashBinIcon}
        label={label}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <ConfirmDialog
          title="Contactpersoon verwijderen"
          confirmText="Verwijderen"
          onConfirm={onConfirm}
          onCancel={() => setIsOpen(false)}
          isPending={isPending}
        >
          Weet je zeker dat je contactpersoon{" "}
          <strong>{contact.fullname}</strong> wilt verwijderen?
        </ConfirmDialog>
      )}
    </>
  )
}

export default DeleteHoaContact
