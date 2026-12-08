import { describe, it, expect } from "vitest"
import {
  defaultCasesFilters,
  hasActiveCasesFilters,
  parseCasesFilters,
  serializeCasesFilters
} from "../useCasesFilters"
import { sortingOptions } from "../sortingOptions"

describe("the filters of the cases overview in the URL", () => {
  it("has an empty URL for the defaults", () => {
    expect(serializeCasesFilters(defaultCasesFilters).toString()).toBe("")
    expect(parseCasesFilters(new URLSearchParams())).toEqual(
      defaultCasesFilters
    )
  })

  it("reads back what it wrote", () => {
    const filters = {
      adviceType: "Energieadvies",
      advisor: ["3"],
      applicationType: "Advies",
      caseCloseReason: ["1", "2"],
      district: ["Centrum", "Noord"],
      endDateRangeAfter: "2026-01-01",
      endDateRangeBefore: "2026-12-31",
      isClosedFilter: "",
      isSmallHoa: "true",
      neighborhood: ["Jordaan"],
      pagination: { page: 3, pageSize: 100 },
      requestDateRangeAfter: "2025-01-01",
      requestDateRangeBefore: "2025-06-30",
      searchString: "Amstel 1",
      sorting: { dataIndex: "updated", order: "ASCEND" as const },
      status: ["Afgesloten"]
    }

    const params = serializeCasesFilters(filters)

    expect(params.toString()).toBe(
      "zoekterm=Amstel+1&adviestype=Energieadvies&aanvraagtype=Advies" +
        "&aanvraagdatumNa=2025-01-01&aanvraagdatumVoor=2025-06-30" +
        "&einddatumNa=2026-01-01&einddatumVoor=2026-12-31" +
        "&status=Afgesloten&stadsdeel=Centrum&stadsdeel=Noord&buurt=Jordaan" +
        "&adviseur=3&afsluitreden=1&afsluitreden=2" +
        "&toon=alle&vveGrootte=klein&pagina=3&perPagina=100&sorteer=gewijzigd"
    )
    expect(parseCasesFilters(params)).toEqual(filters)
  })

  it("falls back to the default for a value that makes no sense", () => {
    const filters = parseCasesFilters(
      new URLSearchParams(
        "pagina=0&perPagina=7&toon=iets&vveGrootte=reus&aanvraagdatumNa=gisteren&sorteer=-kleur"
      )
    )

    expect(filters).toEqual(defaultCasesFilters)
  })

  it("knows every option of Sorteren op", () => {
    sortingOptions.forEach(({ sorting }) => {
      const filters = { ...defaultCasesFilters, sorting }
      expect(parseCasesFilters(serializeCasesFilters(filters)).sorting).toEqual(
        sorting
      )
    })
  })

  it("does not count the sorting and the page as a filter", () => {
    expect(
      hasActiveCasesFilters({
        ...defaultCasesFilters,
        pagination: { page: 2, pageSize: 100 },
        sorting: { dataIndex: "status", order: "ASCEND" }
      })
    ).toBe(false)
    expect(
      hasActiveCasesFilters({ ...defaultCasesFilters, district: ["Noord"] })
    ).toBe(true)
  })
})
