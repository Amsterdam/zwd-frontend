import { DataList, Link } from "@amsterdam/design-system-react"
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

/** The details of a HOA as a Data List (as in zaken-frontend). */
export const HoaDescription: React.FC<Props> = ({ hoa }) => {
  const apartmentsLink = useHoaTabLink("?tab=woningen")
  const items = [
    { label: "KVK-nummer", value: capitalizeOrDash(hoa.kvk_nummer) },
    { label: "Postcode", value: capitalizeOrDash(hoa.zip_code) },
    { label: "Stadsdeel", value: capitalizeOrDash(hoa.district) },
    { label: "Wijk", value: capitalizeOrDash(hoa.wijk) },
    { label: "Buurt", value: capitalizeOrDash(hoa.neighborhood) },
    {
      label: "Prioriteitsbuurt",
      value: hoa.is_priority_neighborhood ? "Ja" : "Nee"
    },
    { label: "Bouwjaar", value: capitalizeOrDash(hoa.build_year) },
    {
      label: "Aantal woningen",
      value: (
        <Link {...apartmentsLink}>{hoa.number_of_apartments} woningen</Link>
      )
    },
    {
      label: "Monument status",
      value: capitalizeOrDash(hoa.monument_status)
    },
    {
      label: "Beschermd stadsdorpsgezicht",
      value: capitalizeOrDash(hoa.beschermd_stadsdorpsgezicht)
    },
    {
      label: "Ligt in beschermd gebied",
      value: capitalizeOrDash(hoa.ligt_in_beschermd_gebied)
    }
  ]

  return (
    <DataList>
      {items.map(({ label, value }) => (
        <DataList.Item key={label}>
          <DataList.Key>{label}</DataList.Key>
          <DataList.Value>{value}</DataList.Value>
        </DataList.Item>
      ))}
      {/* The only values the team keeps itself (and can change). */}
      <FaseItem hoaId={hoa.id} />
      <TagsItem hoaId={hoa.id} />
    </DataList>
  )
}

export default HoaDescription
