// @vitest-environment node
import { describe, expect, it } from "vitest"
import { Font, renderToBuffer } from "@react-pdf/renderer"
import regularFont from "../assets/AmsterdamSans-Regular.ttf?url"
import boldFont from "../assets/AmsterdamSans-Bold.ttf?url"
import { CasePdfDocument } from "../CasePdfDocument"

// Makes the real pdf: what goes wrong in react-pdf, only shows in the layout.

// In a test, a ?url import is the path from the root of the project.
const projectRoot = new URL(import.meta.url).pathname.split("/src/")[0]
const fontPath = (url: string) => projectRoot + url

const caseData = {
  prefixed_dossier_id: "12ABC",
  application_type: "Advies",
  request_date: "2026-01-02",
  advice_type: "Energieadvies",
  advisor: { name: "Adviesbureau" }
} as unknown as components["schemas"]["Case"]

const getHoa = (numOwners: number) =>
  ({
    name: "VvE Voorbeeld",
    zip_code: "1000AA",
    build_year: 1930,
    number_of_apartments: numOwners,
    contacts: [
      {
        id: 1,
        fullname: "Persoon Een",
        role: "Bestuurder",
        email: "een@example.org",
        phone: "0201234567"
      }
    ],
    owners: Array.from({ length: numOwners }, (_, index) => ({
      name: `Eigenaar${index + 1}.`,
      type: "Particulier",
      number_of_apartments: 1
    }))
  }) as unknown as components["schemas"]["HomeownerAssociationDetail"]

const render = (props: Partial<Parameters<typeof CasePdfDocument>[0]> = {}) =>
  renderToBuffer(
    <CasePdfDocument
      caseData={caseData}
      hoa={getHoa(3)}
      createdAt={new Date(2026, 11, 30)}
      fontFamily="Helvetica"
      {...props}
    />
  )

const inflate = (data: string) =>
  new Response(
    new Blob([Uint8Array.from(data, (char) => char.charCodeAt(0))])
      .stream()
      .pipeThrough(new DecompressionStream("deflate"))
  ).text()

/** The text of a pdf in Helvetica: in that font, a character is its own code. */
const getText = async (pdf: Uint8Array) => {
  // One character per byte.
  const content = Array.from(pdf, (byte) => String.fromCharCode(byte)).join("")
  const streams = await Promise.all(
    [...content.matchAll(/stream\n([^]*?)\nendstream/g)].map(([, data]) =>
      inflate(data)
    )
  )
  return [...streams.join("\n").matchAll(/\[(.*?)\] TJ/g)]
    .flatMap(([, line]) => [...line.matchAll(/<([0-9a-f]*)>/g)])
    .flatMap(([, hex]) => hex.match(/../g) ?? [])
    .map((code) => String.fromCharCode(parseInt(code, 16)))
    .join("")
}

describe("CasePdfDocument", () => {
  it("shows the case, the HOA, the contacts and the owners", async () => {
    const text = await getText(await render())

    for (const expected of [
      "Verduurzamingsadvies",
      "12ABC",
      "02-01-2026",
      "Adviesbureau",
      "1000AA",
      "Persoon Een",
      "een@example.org",
      "Eigenaar3.",
      "Gegenereerd op30-12-2026"
    ]) {
      expect(text).toContain(expected)
    }
  })

  it("shows all the owners of a large HOA, on more pages", async () => {
    const text = await getText(await render({ hoa: getHoa(150) }))

    for (let number = 1; number <= 150; number++) {
      expect(text).toContain(`Eigenaar${number}.`)
    }
    expect(text).toMatch(/Pagina 3 van \d/)
  })

  it("shows the meeting of a case of the activation team", async () => {
    const text = await getText(
      await render({
        caseData: {
          ...caseData,
          application_type: "Activatieteam",
          activation_team: {
            type: "Ledenvergadering",
            meeting_date: "2026-03-04",
            subject: "zonnepanelen"
          }
        }
      })
    )

    expect(text).toContain("Ledenvergadering")
    expect(text).toContain("04-03-2026")
    expect(text).toContain("Zonnepanelen")
    expect(text).not.toContain("Adviestype")
  })

  it("can be made in Amsterdam Sans, without contacts and owners", async () => {
    Font.register({
      family: "Amsterdam Sans",
      fonts: [
        { src: fontPath(regularFont), fontWeight: "normal" },
        { src: fontPath(boldFont), fontWeight: "bold" }
      ]
    })
    const pdf = await render({
      hoa: { ...getHoa(0), name: "VvE Café Şahin", contacts: [] },
      fontFamily: undefined
    })

    expect(new TextDecoder().decode(pdf.subarray(0, 5))).toBe("%PDF-")
  })
})
