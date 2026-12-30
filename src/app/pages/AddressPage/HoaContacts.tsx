import { Badge, Row } from "@amsterdam/design-system-react"
import { ColumnType, Table, SectionHeading } from "app/components"
import { CopyEmailButton } from "app/components/CopyEmailButton/CopyEmailButton"
import { useMemo } from "react"
import { useHomeownerAssociationContacts } from "app/api/hooks"
import { formatDate } from "app/utils"
import DeleteHoaContact from "./DeleteHoaContact/DeleteHoaContact"
import EditHoaContact from "./EditHoaContact/EditHoaContact"
import AddHoaContact from "./AddHoaContact/AddHoaContact"

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
}

type Contact = components["schemas"]["Contact"]

export const HoaContacts: React.FC<Props> = ({ hoaId }) => {
  const { data: contacts, isLoading } = useHomeownerAssociationContacts(hoaId)

  // A fixed order: by name, A-Z.
  const sortedContacts = useMemo(
    () =>
      [...(contacts ?? [])].sort((a, b) =>
        a.fullname.localeCompare(b.fullname, "nl")
      ),
    [contacts]
  )

  const columns: ColumnType<Contact>[] = [
    {
      header: "Naam",
      dataIndex: "fullname",
      render: (name, record: Contact) =>
        record.is_primary ? (
          <Row gap="x-small" alignVertical="center" wrap>
            {name}
            <Badge label="Primair" color="azure" />
          </Row>
        ) : (
          name
        )
    },
    {
      header: "E-mail",
      dataIndex: "email"
    },
    {
      header: "Telefoon",
      dataIndex: "phone"
    },
    {
      header: "Functie in VvE",
      dataIndex: "role"
    },
    {
      header: "Cursusdatum",
      dataIndex: "course_date",
      render: (value) => (value ? formatDate(value) : "")
    },
    {
      header: "Acties",
      dataIndex: "actions",
      render: (_, record: Contact) => (
        // The key: see the columns of the communication notes.
        <Row key={record.id} gap="small">
          <CopyEmailButton email={record.email} name={record.fullname} />
          <EditHoaContact
            hoaId={hoaId}
            contact={record}
            label={`Bewerk ${record.fullname}`}
          />
          <DeleteHoaContact
            hoaId={hoaId}
            contact={record}
            label={`Verwijder ${record.fullname}`}
          />
        </Row>
      )
    }
  ] as ColumnType<Contact>[]

  return (
    <>
      <SectionHeading
        title={`Contactpersonen${contacts ? ` (${contacts.length})` : ""}`}
        action={<AddHoaContact hoaId={hoaId} />}
      />
      <Table
        loading={isLoading}
        data={sortedContacts}
        columns={columns}
        emptyPlaceholder="Geen contactpersonen gevonden"
      />
    </>
  )
}

export default HoaContacts
