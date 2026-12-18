import { createWorkbook } from "app/utils/xlsx"

const hoaColumns = [
  { key: "name", header: "Statutaire naam" },
  { key: "number_of_apartments", header: "Aantal appartementen" },
  { key: "district", header: "Stadsdeel" },
  { key: "neighborhood", header: "Buurt" },
  { key: "course_participant_count", header: "Aantal cursusdeelnemers" },
  { key: "letter_count", header: "Aantal brieven" },
  { key: "advice_cases_count", header: "Aantal advieszaken" },
  { key: "activationteam_cases_count", header: "Aantal activeringsteam zaken" },
  { key: "fase", header: "Fase" },
  { key: "tags", header: "Tags" }
]

export type ExpandedHoa = components["schemas"]["HomeownerAssociation"] & {
  advice_cases_count: number
  activationteam_cases_count: number
  letter_count: number
  course_participant_count: number
}

export const createExcel = (data: ExpandedHoa[]) => {
  const workbook = createWorkbook()
  const worksheet = workbook.addWorksheet("VvE's")

  worksheet.columns = hoaColumns
  worksheet.columns.forEach((column) => {
    column.width = 15
  })
  // Longer texts: the fase and the tags.
  worksheet.getColumn(9).width = 25
  worksheet.getColumn(10).width = 100
  worksheet.getRow(1).font = { bold: true }

  data.forEach((hoaItem) => {
    const row = {
      name: hoaItem?.name,
      number_of_apartments: hoaItem?.number_of_apartments,
      district: hoaItem?.district,
      neighborhood: hoaItem?.neighborhood,
      course_participant_count: hoaItem?.course_participant_count,
      letter_count: hoaItem?.letter_count,
      advice_cases_count: hoaItem?.advice_cases_count,
      activationteam_cases_count: hoaItem?.activationteam_cases_count,
      fase: hoaItem?.fase?.name,
      tags: hoaItem?.tags?.map(({ name }) => name).join(", ")
    }
    worksheet.addRow(row)
  })

  return workbook
}
