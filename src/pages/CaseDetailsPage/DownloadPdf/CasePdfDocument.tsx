import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer"
import { formatDate } from "@/utils"
import {
  getCaseFields,
  getHoaFields,
  getTitle,
  type Field
} from "./casePdfData"
import { AMSTERDAM_SANS, FALLBACK_FONT } from "./pdfFonts"
import { PdfLogo } from "./PdfLogo"

export type CasePdfProps = {
  caseData: components["schemas"]["Case"]
  hoa: components["schemas"]["HomeownerAssociationDetail"]
  /** The day the pdf is made, shown in it. */
  createdAt: Date
  /** Amsterdam Sans, unless it failed to load: then FALLBACK_FONT. */
  fontFamily?: string
}

// The layout of a report as in top-frontend-v2: the template of the city,
// measured in mm from the top left of the A4.
const mm = (value: number) => (value * 72) / 25.4
const TEXT_LEFT = mm(31)
const TEXT_RIGHT = mm(210 - 181)
/** The line height of the text, in pt. */
const LINE = 14

const createStyles = (fontFamily: string) => {
  // Helvetica has its bold as a font of its own.
  const bold =
    fontFamily === FALLBACK_FONT
      ? { fontFamily: "Helvetica-Bold" }
      : { fontFamily, fontWeight: "bold" as const }
  const line = { lineHeight: `${LINE}pt` }

  return StyleSheet.create({
    page: {
      paddingTop: mm(47),
      paddingBottom: mm(297 - 270),
      paddingLeft: TEXT_LEFT,
      paddingRight: TEXT_RIGHT,
      fontFamily,
      // No lineHeight here: on the Page it hides the page numbers.
      fontSize: 10,
      color: "#000000"
    },
    logo: { position: "absolute", top: mm(8), left: mm(12.5) },
    date: {
      position: "absolute",
      top: mm(11),
      left: mm(145),
      right: TEXT_RIGHT,
      fontSize: 8.5,
      lineHeight: "12pt"
    },
    // The name of the HOA on the following pages, on one line.
    header: {
      position: "absolute",
      top: mm(11),
      left: TEXT_LEFT,
      right: mm(210 - 31 - 105),
      fontSize: 8.5,
      lineHeight: "12pt"
    },
    title: { ...bold, fontSize: 21, lineHeight: "28pt", marginTop: mm(9) },
    subtitle: { ...bold, fontSize: 11, ...line, marginTop: LINE / 2 },
    heading: {
      ...bold,
      fontSize: 13,
      ...line,
      marginTop: 2 * LINE,
      marginBottom: LINE / 2
    },
    text: line,
    row: { flexDirection: "row", minHeight: LINE },
    label: { width: mm(62), paddingRight: 12, ...line },
    value: { flex: 1, ...line },
    contact: { marginBottom: LINE / 2 },
    bold,
    tableHead: {
      ...bold,
      flexDirection: "row",
      borderBottomWidth: 0.5,
      borderBottomColor: "#000000"
    },
    cellType: { width: mm(45), paddingRight: 12, ...line },
    cellNumber: { width: mm(20), textAlign: "right", ...line },
    cellName: { flex: 1, paddingRight: 12, ...line },
    pageNumber: {
      position: "absolute",
      top: mm(282) - 10,
      left: TEXT_LEFT,
      right: TEXT_RIGHT,
      textAlign: "right"
    }
  })
}

type Styles = ReturnType<typeof createStyles>

const Fields: React.FC<{ title: string; fields: Field[]; styles: Styles }> = ({
  title,
  fields,
  styles
}) => (
  <View wrap={false}>
    <Text style={styles.heading}>{title}</Text>
    {fields.map(({ label, value }) => (
      <View key={label} style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    ))}
  </View>
)

const Contacts: React.FC<{
  contacts: CasePdfProps["hoa"]["contacts"]
  styles: Styles
}> = ({ contacts, styles }) => (
  <View>
    {/* Not alone at the bottom of a page. */}
    <Text style={styles.heading} minPresenceAhead={3 * LINE}>
      Contactpersonen
    </Text>
    {contacts.length === 0 && <Text style={styles.text}>-</Text>}
    {contacts.map((contact) => (
      <View key={contact.id} style={styles.contact} wrap={false}>
        <Text style={styles.text}>
          <Text style={styles.bold}>{contact.fullname}</Text> ({contact.role})
        </Text>
        <Text style={styles.text}>{contact.email}</Text>
        <Text style={styles.text}>{contact.phone}</Text>
      </View>
    ))}
  </View>
)

const Owners: React.FC<{
  owners: NonNullable<CasePdfProps["hoa"]["owners"]>
  styles: Styles
}> = ({ owners, styles }) => (
  <View>
    <Text style={styles.heading} minPresenceAhead={4 * LINE}>
      Eigenaren
    </Text>
    {owners.length === 0 ? (
      <Text style={styles.text}>-</Text>
    ) : (
      <View>
        {/* Fixed: also above the rows on the following pages. */}
        <View style={styles.tableHead} fixed>
          <Text style={styles.cellName}>Naam</Text>
          <Text style={styles.cellType}>Type</Text>
          <Text style={styles.cellNumber}>Woningen</Text>
        </View>
        {owners.map((owner, index) => (
          <View key={index} style={styles.row} wrap={false}>
            <Text style={styles.cellName}>{owner.name ?? "Onbekend"}</Text>
            <Text style={styles.cellType}>{owner.type}</Text>
            <Text style={styles.cellNumber}>{owner.number_of_apartments}</Text>
          </View>
        ))}
      </View>
    )}
  </View>
)

/** A case with its HOA, the contacts and all the owners. */
export const CasePdfDocument = ({
  caseData,
  hoa,
  createdAt,
  fontFamily = AMSTERDAM_SANS
}: CasePdfProps) => {
  const styles = createStyles(fontFamily)
  const title = getTitle(caseData)

  return (
    <Document
      title={`${title} ${hoa.name}`}
      author="Gemeente Amsterdam"
      language="nl"
    >
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.logo}>
          <PdfLogo />
        </View>
        <View style={styles.date} fixed>
          <Text>Gegenereerd op</Text>
          <Text>{formatDate(createdAt.toISOString())}</Text>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{hoa.name}</Text>

        <Fields
          title="Zaakdetails"
          fields={getCaseFields(caseData)}
          styles={styles}
        />
        <Fields
          title="VvE-gegevens"
          fields={getHoaFields(hoa)}
          styles={styles}
        />
        <Contacts contacts={hoa.contacts} styles={styles} />
        <Owners owners={hoa.owners ?? []} styles={styles} />

        <Text
          style={styles.header}
          fixed
          render={({ pageNumber }) => (pageNumber > 1 ? hoa.name : "")}
        />
        <Text
          style={styles.pageNumber}
          fixed
          render={({ pageNumber, totalPages }) =>
            `Pagina ${pageNumber} van ${totalPages}`
          }
        />
      </Page>
    </Document>
  )
}

export default CasePdfDocument
