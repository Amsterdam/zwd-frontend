import { describe, it, expect } from "vitest"
import { createExcel, type ExpandedHoa } from "./createExcel"

describe("createExcel", () => {
  it("should create a workbook with correct columns and data", () => {
    // Only the fields the Excel file uses.
    const mockData = [
      {
        name: "VVE De Zonnebloem",
        number_of_apartments: 10,
        district: "Stadsdeel A",
        neighborhood: "Centrum",
        course_participant_count: 3,
        letter_count: 5,
        advice_cases_count: 2,
        activationteam_cases_count: 0,
        fase: { id: 3, name: "Fase 2: Advies", position: 2, color: "azure" },
        tags: [
          { id: 4, name: "ALV" },
          { id: 2, name: "Cursus" }
        ]
      },
      // Without a fase and tags
      { name: "VVE De Roos", fase: null, tags: [] }
    ] as ExpandedHoa[]

    const workbook = createExcel(mockData)
    const worksheet = workbook.getWorksheet("VvE's")

    // Controleer of worksheet bestaat
    expect(worksheet).toBeDefined()

    // Controleer kolommen
    const headerRow = worksheet?.getRow(1)
    const headerValues = Array.isArray(headerRow?.values)
      ? headerRow!.values.slice(1)
      : []
    expect(headerValues).toEqual([
      "Statutaire naam",
      "Aantal appartementen",
      "Stadsdeel",
      "Buurt",
      "Aantal cursusdeelnemers",
      "Aantal brieven",
      "Aantal advieszaken",
      "Aantal activeringsteam zaken",
      "Fase",
      "Tags"
    ])

    // Controleer eerste rij data
    if (!worksheet) {
      throw new Error('Worksheet "VvE\'s" not found')
    }
    const firstRow = worksheet.getRow(2)
    expect(firstRow.getCell(1).value).toBe("VVE De Zonnebloem")
    expect(firstRow.getCell(2).value).toBe(10)
    expect(firstRow.getCell(3).value).toBe("Stadsdeel A")
    expect(firstRow.getCell(4).value).toBe("Centrum")
    expect(firstRow.getCell(5).value).toBe(3)
    expect(firstRow.getCell(6).value).toBe(5)
    expect(firstRow.getCell(7).value).toBe(2)
    expect(firstRow.getCell(9).value).toBe("Fase 2: Advies")
    expect(firstRow.getCell(10).value).toBe("ALV, Cursus")

    const secondRow = worksheet.getRow(3)
    expect(secondRow.getCell(1).value).toBe("VVE De Roos")
    expect(secondRow.getCell(9).value).toBeFalsy()
    expect(secondRow.getCell(10).value).toBeFalsy()
  })
})
