import type { Sorting, SortingOption } from "app/components"

type Apartment = components["schemas"]["Apartment"]

const compareText = (a?: string | null, b?: string | null) => {
  // Without a value last, whatever the order.
  if (!a && !b) return 0
  if (!a) return 1
  if (!b) return -1
  return a.localeCompare(b, "nl", { numeric: true })
}

// A part of an address: without one first (2 before 2A).
const comparePart = (a?: string | null, b?: string | null) =>
  (a ?? "").localeCompare(b ?? "", "nl", { numeric: true })

// By street, then house number, letter and addition (2, 2-1, 2A, 10).
const compareAddress = (a: Apartment, b: Apartment) =>
  compareText(a.straatnaam, b.straatnaam) ||
  (a.huisnummer ?? 0) - (b.huisnummer ?? 0) ||
  comparePart(a.huisletter, b.huisletter) ||
  comparePart(a.huisnummertoevoeging, b.huisnummertoevoeging)

// The order of a field; the ones without a value last, in both orders.
const byField =
  (field: "postcode" | "eigenaar_type" | "eigenaar_naam") =>
  (a: Apartment, b: Apartment, order: TABLE.SortOrder) => {
    const result = compareText(a[field], b[field])
    const hasEmpty = !a[field] || !b[field]
    return order === "DESCEND" && !hasEmpty ? -result : result
  }

const postcode = byField("postcode")
const ownerType = byField("eigenaar_type")
const ownerName = byField("eigenaar_naam")

// With the same value, the next field decides (always A-Z), then the address.
const comparators: Record<
  string,
  (a: Apartment, b: Apartment, order: TABLE.SortOrder) => number
> = {
  adres: (a, b, order) =>
    order === "DESCEND" ? -compareAddress(a, b) : compareAddress(a, b),
  postcode: (a, b, order) => postcode(a, b, order) || compareAddress(a, b),
  eigenaar_type: (a, b, order) =>
    ownerType(a, b, order) || ownerName(a, b, "ASCEND") || compareAddress(a, b),
  eigenaar_naam: (a, b, order) =>
    ownerName(a, b, order) || ownerType(a, b, "ASCEND") || compareAddress(a, b)
}

export const defaultSorting: Sorting = { dataIndex: "adres", order: "ASCEND" }

export const sortingOptions: SortingOption[] = [
  { label: "Adres A-Z", sorting: defaultSorting },
  { label: "Adres Z-A", sorting: { dataIndex: "adres", order: "DESCEND" } },
  {
    label: "Postcode oplopend",
    sorting: { dataIndex: "postcode", order: "ASCEND" }
  },
  {
    label: "Postcode aflopend",
    sorting: { dataIndex: "postcode", order: "DESCEND" }
  },
  {
    label: "Eigenaar type A-Z",
    sorting: { dataIndex: "eigenaar_type", order: "ASCEND" }
  },
  {
    label: "Eigenaar type Z-A",
    sorting: { dataIndex: "eigenaar_type", order: "DESCEND" }
  },
  {
    label: "Eigenaar naam A-Z",
    sorting: { dataIndex: "eigenaar_naam", order: "ASCEND" }
  },
  {
    label: "Eigenaar naam Z-A",
    sorting: { dataIndex: "eigenaar_naam", order: "DESCEND" }
  }
]

/** The sorting in the URL ("adres", "-postcode"); otherwise the default. */
export const parseSorting = (value: string): Sorting => {
  const isDescending = value.startsWith("-")
  const dataIndex = value.slice(isDescending ? 1 : 0)
  return comparators[dataIndex]
    ? { dataIndex, order: isDescending ? "DESCEND" : "ASCEND" }
    : defaultSorting
}

/** The sorting for the URL; empty for the default. */
export const serializeSorting = ({ dataIndex, order }: Sorting) =>
  dataIndex === defaultSorting.dataIndex && order === defaultSorting.order
    ? ""
    : `${order === "DESCEND" ? "-" : ""}${dataIndex}`

/**
 * The apartments in the chosen order. All of them are loaded, so the sorting
 * is done here.
 */
export const sortApartments = (
  apartments: Apartment[],
  { dataIndex, order }: Sorting
) => {
  const compare = comparators[dataIndex] ?? comparators.adres
  return [...apartments].sort((a, b) => compare(a, b, order))
}
