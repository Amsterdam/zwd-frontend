import { afterEach, describe, expect, it, vi } from "vitest"
import { render } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { HoaDescription } from "../HoaDescription"

vi.mock("../KvkItem/KvkItem", () => ({ default: () => <dt>KVK-nummer</dt> }))
vi.mock("../FaseItem/FaseItem", () => ({ default: () => <dt>Fase</dt> }))
vi.mock("../TagsItem/TagsItem", () => ({ default: () => <dt>Tags</dt> }))

const hoa = {
  id: 7,
  name: "VvE Voorbeeld",
  number_of_apartments: 80
} as components["schemas"]["HomeownerAssociation"]

/** The labels in each column, in a window of this width (in rem). */
const renderColumns = (width: number) => {
  // jsdom has no matchMedia.
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: width >= parseFloat(query.replace("(min-width: ", "")),
    addEventListener: () => {},
    removeEventListener: () => {}
  }))
  const { container } = render(<HoaDescription hoa={hoa} />, {
    wrapper: MemoryRouter
  })
  return Array.from(container.querySelectorAll("dl"), (list) =>
    Array.from(list.querySelectorAll("dt"), (term) => term.textContent)
  )
}

describe("HoaDescription", () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    { width: 40, count: 1 },
    { width: 90, count: 2 },
    { width: 120, count: 3 }
  ])("shows $count column(s), always in the same order", ({ width, count }) => {
    const columns = renderColumns(width)

    expect(columns).toHaveLength(count)
    expect(columns.flat()).toEqual([
      "KVK-nummer",
      "Postcode",
      "Stadsdeel",
      "Wijk",
      "Buurt",
      "Prioriteitsbuurt",
      "Bouwjaar",
      "Aantal woningen",
      "Monument status",
      "Beschermd stadsdorpsgezicht",
      "Ligt in beschermd gebied",
      "Fase",
      "Tags"
    ])
  })
})
