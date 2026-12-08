import { useMemo } from "react"
import { useParams } from "react-router-dom"
import { Column, Grid } from "@amsterdam/design-system-react"
import {
  PageHeading,
  SortingFilter,
  Table,
  type ColumnType
} from "app/components"
import { useURLState } from "app/hooks"
import {
  useHomeownerAssociation,
  useHomeownerAssociationApartments
} from "app/state/rest"
import styles from "app/components/Filters/filters.module.css"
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

// Sorting is done with "Sorteren op" above the table.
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

export const ApartmentsPage: React.FC = () => {
  const { hoaId } = useParams()
  const [hoa] = useHomeownerAssociation(Number(hoaId))
  const [apartments, { isBusy }] = useHomeownerAssociationApartments(
    Number(hoaId)
  )
  // In the URL, like the order of the overviews ("sorteer").
  const [sort, setSort] = useURLState("sorteer", "")
  const sorting = parseSorting(sort)

  const data = useMemo(
    () => sortApartments(apartments ?? [], parseSorting(sort)),
    [apartments, sort]
  )

  const count = hoa?.number_of_apartments
    ? ` (${hoa.number_of_apartments})`
    : ""

  return (
    <>
      <PageHeading
        label={hoa ? `Woningen${count} - ${hoa.name}` : "Woningen"}
      />
      <Grid.Cell span="all">
        <Column gap="large">
          <div className={styles.filters}>
            <SortingFilter
              options={sortingOptions}
              sorting={sorting}
              onChange={(sorting) => setSort(serializeSorting(sorting))}
            />
          </div>
          <Table<Apartment>
            columns={columns}
            data={data}
            loading={isBusy}
            emptyPlaceholder="Er zijn geen woningen gevonden."
            pagination={{ pageSize: 100 }}
          />
        </Column>
      </Grid.Cell>
    </>
  )
}

export default ApartmentsPage
