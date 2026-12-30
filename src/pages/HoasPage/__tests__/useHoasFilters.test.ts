import { describe, it, expect } from "vitest"
import {
  defaultHoasFilters,
  parseHoasFilters,
  serializeHoasFilters
} from "../useHoasFilters"
import { sortingOptions } from "../sortingOptions"

describe("the filters of the HOA overview in the URL", () => {
  it("has an empty URL for the defaults", () => {
    expect(serializeHoasFilters(defaultHoasFilters).toString()).toBe("")
    expect(parseHoasFilters(new URLSearchParams())).toEqual(defaultHoasFilters)
  })

  it("reads back what it wrote", () => {
    const filters = {
      district: ["Noord"],
      fase: ["1", "3"],
      isSmallHoa: "true",
      letterCount: "2",
      neighborhood: ["Buiksloot"],
      pagination: { page: 4, pageSize: 100 },
      participantCount: "1",
      searchString: "Voorbeeld",
      sorting: { dataIndex: "letter_count", order: "DESCEND" as const },
      tag: ["4"]
    }

    const params = serializeHoasFilters(filters)

    expect(params.toString()).toBe(
      "zoekterm=Voorbeeld&stadsdeel=Noord&buurt=Buiksloot&fase=1&fase=3&tag=4" +
        "&vveGrootte=klein&minCursisten=1&minBrieven=2&pagina=4&perPagina=100&sorteer=-brieven"
    )
    expect(parseHoasFilters(params)).toEqual(filters)
  })

  it("ignores a count it does not know", () => {
    expect(
      parseHoasFilters(new URLSearchParams("minCursisten=7")).participantCount
    ).toBe("")
  })

  it("knows every option of Sorteren op", () => {
    sortingOptions.forEach(({ sorting }) => {
      const filters = { ...defaultHoasFilters, sorting }
      expect(parseHoasFilters(serializeHoasFilters(filters)).sorting).toEqual(
        sorting
      )
    })
  })
})
