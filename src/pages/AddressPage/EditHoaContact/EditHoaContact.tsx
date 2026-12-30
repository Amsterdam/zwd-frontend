import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { PencilIcon } from "@amsterdam/design-system-react-icons"
import { useCreateOrUpdateContacts } from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"
import {
  HoaContactDialog,
  type ContactData
} from "../HoaContactDialog/HoaContactDialog"

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
  contact: components["schemas"]["Contact"]
  label: string
}

export const EditHoaContact: React.FC<Props> = ({ hoaId, contact, label }) => {
  const [isOpen, setIsOpen] = useState(false)
  const { mutate: saveContacts, isPending } = useCreateOrUpdateContacts(hoaId)
  const { showToast } = useToast()

  const onSubmit = (data: ContactData) =>
    saveContacts(
      { contacts: [{ id: contact.id, ...data }] },
      {
        // On an error the dialog stays open, with what was filled in.
        onSuccess: () => {
          setIsOpen(false)
          showToast({
            severity: "success",
            title: "Contactpersoon opgeslagen",
            description: (
              <>
                <strong>{data.fullname}</strong> is opgeslagen.
              </>
            )
          })
        }
      }
    )

  return (
    <>
      <IconButton
        svg={PencilIcon}
        label={label}
        onClick={() => setIsOpen(true)}
        size="large"
      />
      {isOpen && (
        <HoaContactDialog
          contact={contact}
          heading="Bewerk contactpersoon"
          okText="Opslaan"
          onSubmit={onSubmit}
          onClose={() => setIsOpen(false)}
          isPending={isPending}
        />
      )}
    </>
  )
}

export default EditHoaContact
