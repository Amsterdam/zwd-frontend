import { ColumnType, Table, SectionHeading } from "app/components"
import { Column, StandaloneLink } from "@amsterdam/design-system-react"
import { useHref, useLinkClickHandler } from "react-router-dom"
import { useLinkState } from "app/routing/linkState"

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
  const woningenPath = `/vve/${hoa.id}/woningen`
  const woningenHref = useHref(woningenPath)
  // The current page goes along, for the breadcrumbs back to the VvE.
  const handleWoningenClick = useLinkClickHandler(woningenPath, {
    state: useLinkState()
  })

  return (
    <Column gap="large">
      <section>
        {/* The rows are groups (e.g. all private owners together), not single
        owners: so no number of owners, but how the apartments are divided. */}
        <SectionHeading title="Verdeling van de woningen" />
        <Table
          data={owners}
          columns={columns}
          emptyPlaceholder="Geen eigenaren gevonden"
        />
      </section>
      {/* Below the table: the way to the details of this summary. Only goes
      to another page: a link, not a button (also opens in a new tab). */}
      <StandaloneLink
        href={woningenHref}
        onClick={(event) => {
          handleWoningenClick(event)
          if (!event.defaultPrevented) return
          window.scrollTo(0, 0)
        }}
      >
        Bekijk eigenaren per woning
      </StandaloneLink>
    </Column>
  )
}

export default HoaOwners
