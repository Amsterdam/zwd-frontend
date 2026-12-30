import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useCreateOrUpdateContacts } from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"
import {
  HoaContactDialog,
  type ContactData
} from "../HoaContactDialog/HoaContactDialog"

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
}

export const AddHoaContact: React.FC<Props> = ({ hoaId }) => {
  const [isOpen, setIsOpen] = useState(false)
  const { mutate: saveContacts, isPending } = useCreateOrUpdateContacts(hoaId)
  const { showToast } = useToast()

  const onSubmit = (contact: ContactData) =>
    saveContacts(
      { contacts: [contact] },
      {
        // On an error the dialog stays open, with what was filled in.
        onSuccess: () => {
          setIsOpen(false)
          showToast({
            severity: "success",
            title: "Contactpersoon toegevoegd",
            description: (
              <>
                <strong>{contact.fullname}</strong> is toegevoegd.
              </>
            )
          })
        }
      }
    )

  return (
    <>
      <Button
        variant="secondary"
        icon={PlusIcon}
        iconBefore
        onClick={() => setIsOpen(true)}
      >
        Contactpersoon toevoegen
      </Button>
      {isOpen && (
        <HoaContactDialog
          heading="Contactpersoon toevoegen"
          okText="Toevoegen"
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default AddHoaContact
