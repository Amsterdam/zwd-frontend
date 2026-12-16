import { describe, it, expect } from "vitest"
import {
  defaultTasksFilters,
  parseTasksFilters,
  serializeTasksFilters
} from "../useTasksFilters"
import { sortingOptions } from "../sortingOptions"

describe("the filters of the tasks overview in the URL", () => {
  it("has an empty URL for the defaults", () => {
    expect(serializeTasksFilters(defaultTasksFilters).toString()).toBe("")
    expect(parseTasksFilters(new URLSearchParams())).toEqual(
      defaultTasksFilters
    )
  })

  it("reads back what it wrote", () => {
    const filters = {
      adviceType: "Energieadvies",
      advisor: ["3"],
      applicationType: "Advies",
      district: ["Noord"],
      isSmallHoa: "false",
      neighborhood: ["Jordaan", "Buiksloot"],
      pagination: { page: 2, pageSize: 10 },
      requestDateRangeAfter: "2025-01-01",
      requestDateRangeBefore: "2025-06-30",
      searchString: "ZWD-12",
      sorting: { dataIndex: "name", order: "ASCEND" as const },
      status: ["Open"],
      taskName: "Beoordelen aanvraag"
    }

    const params = serializeTasksFilters(filters)

    expect(params.toString()).toBe(
      "zoekterm=ZWD-12&taak=Beoordelen+aanvraag&adviestype=Energieadvies" +
        "&aanvraagtype=Advies&aanvraagdatumNa=2025-01-01" +
        "&aanvraagdatumVoor=2025-06-30&status=Open&stadsdeel=Noord" +
        "&buurt=Jordaan&buurt=Buiksloot&adviseur=3&vveGrootte=groot" +
        "&pagina=2&perPagina=10&sorteer=taak"
    )
    expect(parseTasksFilters(params)).toEqual(filters)
  })

  it("knows every option of Sorteren op", () => {
    sortingOptions.forEach(({ sorting }) => {
      const filters = { ...defaultTasksFilters, sorting }
      expect(parseTasksFilters(serializeTasksFilters(filters)).sorting).toEqual(
        sorting
      )
    })
  })
})
