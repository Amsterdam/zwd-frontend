import { formatDate } from "@/utils"

type Case = components["schemas"]["Case"]
type Hoa = components["schemas"]["HomeownerAssociationDetail"]

export type Field = { label: string; value: string }

const formatValue = (value: string | number | undefined | null): string => {
  if (!value) return "-"
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return formatDate(value)
  }
  return String(value).charAt(0).toUpperCase() + String(value).slice(1)
}

const isActivationTeam = (caseData: Case) =>
  caseData.application_type === "Activatieteam"

export const getTitle = (caseData: Case): string =>
  isActivationTeam(caseData) ? "Activatieteam" : "Verduurzamingsadvies"

export const getCaseFields = (caseData: Case): Field[] => [
  { label: "Zaak ID", value: formatValue(caseData.prefixed_dossier_id) },
  { label: "Aanvraag", value: formatValue(caseData.application_type) },
  { label: "Aanvraagdatum", value: formatValue(caseData.request_date) },
  ...(isActivationTeam(caseData)
    ? [
        {
          label: "Soort bijeenkomst",
          value: formatValue(caseData.activation_team?.type)
        },
        {
          label: "Datum bijeenkomst",
          value: formatValue(caseData.activation_team?.meeting_date)
        },
        {
          label: "Onderwerp",
          value: formatValue(caseData.activation_team?.subject)
        }
      ]
    : [
        { label: "Adviestype", value: formatValue(caseData.advice_type) },
        ...(caseData.advisor?.name
          ? [{ label: "Adviseur", value: formatValue(caseData.advisor.name) }]
          : [])
      ])
]

export const getHoaFields = (hoa: Hoa): Field[] => [
  { label: "Postcode", value: formatValue(hoa.zip_code) },
  { label: "Stadsdeel", value: formatValue(hoa.district) },
  { label: "Wijk", value: formatValue(hoa.wijk) },
  { label: "Buurt", value: formatValue(hoa.neighborhood) },
  {
    label: "Prioriteitsbuurt",
    value: hoa.is_priority_neighborhood ? "Ja" : "Nee"
  },
  { label: "Bouwjaar", value: formatValue(hoa.build_year) },
  { label: "Aantal woningen", value: formatValue(hoa.number_of_apartments) },
  { label: "Monumentstatus", value: formatValue(hoa.monument_status) },
  {
    label: "Beschermd stads- of dorpsgezicht",
    value: formatValue(hoa.beschermd_stadsdorpsgezicht)
  },
  {
    label: "Ligt in beschermd gebied",
    value: formatValue(hoa.ligt_in_beschermd_gebied)
  }
]
