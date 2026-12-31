import { DataList, Link } from "@amsterdam/design-system-react"
import {
  DataListColumns,
  TWO_COLUMNS_QUERY
} from "@/components/DataListColumns/DataListColumns"
import { useMediaQuery } from "@/hooks"
import { useHoaTabLink } from "./HoaTabLink"
import FaseItem from "./FaseItem/FaseItem"
import TagsItem from "./TagsItem/TagsItem"

type Props = {
  hoa: components["schemas"]["HomeownerAssociation"]
}

// Some values come without a capital ("ja"); an empty one is shown as "-".
export const capitalizeOrDash = (value?: string | number | null) => {
  const text = value === null || value === undefined ? "" : String(value)
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "-"
}

/**
 * How many items are in each column. The last column has the fase and the tags,
 * which are higher than the others.
 */
const COLUMNS = { one: [13], two: [7, 6], three: [6, 5, 2] }

const Item: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children
}) => (
  <DataList.Item>
    <DataList.Key>{label}</DataList.Key>
    <DataList.Value>{children}</DataList.Value>
  </DataList.Item>
)

/**
 * The details of a HOA, in one, two or three columns: the wider the window, the
 * more height is left for the tabs below. The order is always the same.
 */
export const HoaDescription: React.FC<Props> = ({ hoa }) => {
  const apartmentsLink = useHoaTabLink("?tab=woningen")
  const hasTwoColumns = useMediaQuery(TWO_COLUMNS_QUERY)
  // Room for "Wijzigen" beside the fase and the tags in each column.
  const hasThreeColumns = useMediaQuery("(min-width: 112.5rem)")

  const items = [
    <Item key="kvk" label="KVK-nummer">
      {capitalizeOrDash(hoa.kvk_nummer)}
    </Item>,
    <Item key="zip" label="Postcode">
      {capitalizeOrDash(hoa.zip_code)}
    </Item>,
    <Item key="district" label="Stadsdeel">
      {capitalizeOrDash(hoa.district)}
    </Item>,
    <Item key="wijk" label="Wijk">
      {capitalizeOrDash(hoa.wijk)}
    </Item>,
    <Item key="neighborhood" label="Buurt">
      {capitalizeOrDash(hoa.neighborhood)}
    </Item>,
    <Item key="priority" label="Prioriteitsbuurt">
      {hoa.is_priority_neighborhood ? "Ja" : "Nee"}
    </Item>,
    <Item key="year" label="Bouwjaar">
      {capitalizeOrDash(hoa.build_year)}
    </Item>,
    <Item key="apartments" label="Aantal woningen">
      <Link {...apartmentsLink}>{hoa.number_of_apartments} woningen</Link>
    </Item>,
    <Item key="monument" label="Monument status">
      {capitalizeOrDash(hoa.monument_status)}
    </Item>,
    <Item key="stadsdorpsgezicht" label="Beschermd stadsdorpsgezicht">
      {capitalizeOrDash(hoa.beschermd_stadsdorpsgezicht)}
    </Item>,
    <Item key="gebied" label="Ligt in beschermd gebied">
      {capitalizeOrDash(hoa.ligt_in_beschermd_gebied)}
    </Item>,
    // The only values the team keeps itself (and can change).
    <FaseItem key="fase" hoaId={hoa.id} />,
    <TagsItem key="tags" hoaId={hoa.id} />
  ]

  const sizes = hasThreeColumns
    ? COLUMNS.three
    : hasTwoColumns
      ? COLUMNS.two
      : COLUMNS.one

  return <DataListColumns items={items} sizes={sizes} />
}

export default HoaDescription
