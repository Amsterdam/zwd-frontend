import { ColumnType, Table } from "app/components"
import { Button } from "@amsterdam/design-system-react"
import { useNavigate } from "react-router-dom"
import { useLinkState } from "app/routing/linkState"
import TabSectionHeading from "./TabSectionHeading"

type HomeownerAssociationOwner = {
  homeowner_association: number
  id: number
  name: string
  number_of_apartments: number
  type: string
}

type Props = {
  hoa: components["schemas"]["HomeownerAssociation"]
}

const getPercentage = (value: number, total: number) =>
  total === 0 ? 0 : Math.round((value / total) * 100)

const getColumns = (total: number) =>
  [
    {
      header: "Type",
      dataIndex: "type"
    },
    {
      header: "Naam",
      dataIndex: "name"
    },
    {
      header: "Aantal woningen",
      dataIndex: "number_of_apartments"
    },
    {
      header: "Percentage woningen",
      dataIndex: "number_of_apartments",
      render: (_, obj) => `${getPercentage(obj.number_of_apartments, total)}%`
    }
  ] as ColumnType<HomeownerAssociationOwner>[]

export const HoaOwners: React.FC<Props> = ({ hoa }) => {
  // A fixed order: by type, then by name (A-Z).
  const owners = [
    ...((hoa.owners as unknown as HomeownerAssociationOwner[]) ?? [])
  ].sort(
    (a, b) =>
      (a.type ?? "").localeCompare(b.type ?? "", "nl") ||
      (a.name ?? "").localeCompare(b.name ?? "", "nl")
  )
  const columns = getColumns(hoa.number_of_apartments)
  const navigate = useNavigate()
  const linkState = useLinkState()

  return (
    <>
      {/* The rows are groups (e.g. all private owners together), not single
      owners: so no number of owners, but how the apartments are divided. */}
      <TabSectionHeading
        title="Verdeling van de woningen"
        action={
          <Button
            onClick={() => {
              window.scrollTo(0, 0)
              void navigate(`/vve/${hoa?.id}/woningen`, { state: linkState })
            }}
            variant="secondary"
          >
            Bekijk eigenaren per woning
          </Button>
        }
      />
      <Table
        data={owners}
        columns={columns}
        emptyPlaceholder="Geen eigenaren gevonden"
      />
    </>
  )
}

export default HoaOwners
