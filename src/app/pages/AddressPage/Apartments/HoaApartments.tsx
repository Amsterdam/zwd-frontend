import { useMemo } from "react"
import {
  SectionHeading,
  SortingFilter,
  Table,
  type ColumnType
} from "app/components"
import { useURLState } from "app/hooks"
import { useHomeownerAssociationApartments } from "app/api/hooks"
import {
  parseSorting,
  serializeSorting,
  sortApartments,
  sortingOptions
} from "./sortApartments"

type Apartment = components["schemas"]["Apartment"]

const formatHouseNumber = (_text: string, row: Apartment) => {
  const toevoeging = row.huisnummertoevoeging
    ? `-${row.huisnummertoevoeging}`
    : ""
  return `${row.huisnummer ?? ""}${row.huisletter ?? ""}${toevoeging}`
}

// Sorting is done with "Sorteren op" beside the heading.
const columns: ColumnType<Apartment>[] = [
  { header: "Straat", dataIndex: "straatnaam" },
  { header: "Huisnummer", dataIndex: "huisnummer", render: formatHouseNumber },
  { header: "Postcode", dataIndex: "postcode" },
  {
    header: "Eigenaar type",
    dataIndex: "eigenaar_type",
    render: (text) => text || "-"
  },
  {
    header: "Eigenaar naam",
    dataIndex: "eigenaar_naam",
    render: (text) => text || "-"
  }
]

type Props = {
  hoa: components["schemas"]["HomeownerAssociation"]
}

/** The apartments of a HOA, with their owners: a tab of the HOA page. */
export const HoaApartments: React.FC<Props> = ({ hoa }) => {
  const { data: apartments, isLoading } = useHomeownerAssociationApartments(
    hoa.id
  )
  // In the URL, like the order of the overviews ("sorteer").
  const [sort, setSort] = useURLState("sorteer", "")
  const sorting = parseSorting(sort)

  const data = useMemo(
    () => sortApartments(apartments ?? [], parseSorting(sort)),
    [apartments, sort]
  )

  const count = hoa.number_of_apartments ? ` (${hoa.number_of_apartments})` : ""

  return (
    <section>
      {/* The only setting of the table: beside the heading, not on a line of
      its own. */}
      <SectionHeading
        title={`Woningen${count}`}
        action={
          <SortingFilter
            inline
            options={sortingOptions}
            sorting={sorting}
            onChange={(sorting) => setSort(serializeSorting(sorting))}
          />
        }
      />
      <Table<Apartment>
        columns={columns}
        data={data}
        loading={isLoading}
        emptyPlaceholder="Er zijn geen woningen gevonden."
        pagination={{ pageSize: 100 }}
      />
    </section>
  )
}

export default HoaApartments
