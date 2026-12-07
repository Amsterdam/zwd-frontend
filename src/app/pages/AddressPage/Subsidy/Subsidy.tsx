import { DataList, Grid, Paragraph } from "@amsterdam/design-system-react"
import TabSectionHeading from "../TabSectionHeading"

type Props = {
  data?: components["schemas"]["SubsidyItem"][]
}

const formatCurrency = (value?: string | null): string => {
  if (value === null || value === undefined) return "-"
  const number = parseFloat(value)
  if (isNaN(number)) return "-"
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR"
  }).format(number)
}

const formatDate = (value?: string | null): string => {
  if (!value) return "-"
  return new Date(value).toLocaleDateString("nl-NL")
}

const formatValue = (value?: string | number | null): string => {
  if (value === null || value === undefined || value === "") return "-"
  return String(value)
}

/**
 * The subsidies of a HOA: each application in a cell of its own, with its
 * details as a Data List (like the tab "VvE-details").
 */
const Subsidy: React.FC<Props> = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Grid.Cell span="all">
        <Paragraph>Geen subsidieaanvraag bekend</Paragraph>
      </Grid.Cell>
    )
  }

  return (
    <>
      {data.map((item) => {
        const items = [
          { label: "Aanvrager", value: formatValue(item.aanvrager) },
          { label: "Regeling", value: formatValue(item.regelingnaam) },
          { label: "Beleidsterrein", value: formatValue(item.beleidsterrein) },
          {
            label: "Organisatieonderdeel",
            value: formatValue(item.organisatieonderdeel)
          },
          { label: "Projectnaam", value: formatValue(item.projectnaam) },
          {
            label: "Periodiciteit",
            value: formatValue(item.typePeriodiciteit)
          },
          { label: "Subsidiejaar", value: formatValue(item.subsidiejaar) },
          {
            label: "Bedrag aangevraagd",
            value: formatCurrency(item.bedragAangevraagd)
          },
          {
            label: "Bedrag verleend",
            value: formatCurrency(item.bedragVerleend)
          },
          {
            label: "Datum verleningsbesluit",
            value: formatDate(item.publicatiedatumVerleningsbesluit)
          },
          {
            label: "Bedrag vastgesteld",
            value: formatCurrency(item.bedragVastgesteld)
          },
          {
            label: "Datum vaststellingsbesluit",
            value: formatDate(item.publicatiedatumVaststellingsbesluit)
          },
          { label: "Datum overzicht", value: formatDate(item.datumOverzicht) }
        ]

        return (
          <Grid.Cell key={item.id} span={{ narrow: 4, medium: 8, wide: 6 }}>
            <TabSectionHeading
              title={`Subsidieaanvraag ${item.dossiernummer}`}
            />
            <DataList>
              {items.map(({ label, value }) => (
                <DataList.Item key={label}>
                  <DataList.Key>{label}</DataList.Key>
                  <DataList.Value>{value}</DataList.Value>
                </DataList.Item>
              ))}
            </DataList>
          </Grid.Cell>
        )
      })}
    </>
  )
}

export default Subsidy
