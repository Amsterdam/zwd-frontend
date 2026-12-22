import type { Sorting, SortingOption } from "app/components"

type CaseDocument = components["schemas"]["CaseDocument"]

const byCreated = (a: CaseDocument, b: CaseDocument) =>
  new Date(a.created).getTime() - new Date(b.created).getTime()

const byName = (a: CaseDocument, b: CaseDocument) =>
  a.name.localeCompare(b.name, "nl", { numeric: true })

// `direction` is 1 for ascending and -1 for descending. With the same name,
// the newest first, whatever the order.
const comparators: Record<
  string,
  (a: CaseDocument, b: CaseDocument, direction: number) => number
> = {
  aangemaakt: (a, b, direction) => direction * byCreated(a, b),
  naam: (a, b, direction) => direction * byName(a, b) || byCreated(b, a)
}

// The newest first.
export const defaultSorting: Sorting = {
  dataIndex: "aangemaakt",
  order: "DESCEND"
}

export const sortingOptions: SortingOption[] = [
  { label: "Nieuwste eerst", sorting: defaultSorting },
  {
    label: "Oudste eerst",
    sorting: { dataIndex: "aangemaakt", order: "ASCEND" }
  },
  { label: "Naam A-Z", sorting: { dataIndex: "naam", order: "ASCEND" } },
  { label: "Naam Z-A", sorting: { dataIndex: "naam", order: "DESCEND" } }
]

/** The sorting in the URL ("naam", "-naam"); otherwise the default. */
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
 * The documents in the chosen order. All of them are loaded, so the sorting
 * is done here.
 */
export const sortDocuments = (
  documents: CaseDocument[],
  { dataIndex, order }: Sorting
) => {
  const compare = comparators[dataIndex] ?? comparators.aangemaakt
  const direction = order === "DESCEND" ? -1 : 1
  return [...documents].sort((a, b) => compare(a, b, direction))
}
