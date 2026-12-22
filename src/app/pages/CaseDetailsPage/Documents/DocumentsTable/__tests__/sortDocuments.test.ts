import { describe, it, expect } from "vitest"
import {
  defaultSorting,
  parseSorting,
  serializeSorting,
  sortDocuments,
  sortingOptions
} from "../sortDocuments"

type CaseDocument = components["schemas"]["CaseDocument"]

const document = (name: string, created: string) =>
  ({ name, created }) as CaseDocument

const documents = [
  document("Offerte 2.pdf", "2026-03-01T10:00:00Z"),
  document("brief.pdf", "2026-01-01T10:00:00Z"),
  document("Offerte 10.pdf", "2026-02-01T10:00:00Z"),
  document("brief.pdf", "2026-04-01T10:00:00Z")
]

const sorted = (value: string) =>
  sortDocuments(documents, parseSorting(value)).map(
    ({ name, created }) => `${name} ${created.slice(0, 7)}`
  )

describe("sortDocuments", () => {
  it("shows the newest first by default", () => {
    expect(sorted("")).toEqual([
      "brief.pdf 2026-04",
      "Offerte 2.pdf 2026-03",
      "Offerte 10.pdf 2026-02",
      "brief.pdf 2026-01"
    ])
  })

  it("sorts on the date, oldest first", () => {
    expect(sorted("aangemaakt")).toEqual([
      "brief.pdf 2026-01",
      "Offerte 10.pdf 2026-02",
      "Offerte 2.pdf 2026-03",
      "brief.pdf 2026-04"
    ])
  })

  it("sorts on the name, with numbers in order and the newest first for the same name", () => {
    expect(sorted("naam")).toEqual([
      "brief.pdf 2026-04",
      "brief.pdf 2026-01",
      "Offerte 2.pdf 2026-03",
      "Offerte 10.pdf 2026-02"
    ])
    expect(sorted("-naam")).toEqual([
      "Offerte 10.pdf 2026-02",
      "Offerte 2.pdf 2026-03",
      "brief.pdf 2026-04",
      "brief.pdf 2026-01"
    ])
  })
})

describe("the sorting in the URL", () => {
  it("falls back to the default for an unknown value", () => {
    expect(parseSorting("onbekend")).toEqual(defaultSorting)
  })

  it("leaves the default out of the URL and reads back every option", () => {
    expect(serializeSorting(defaultSorting)).toBe("")
    sortingOptions.forEach(({ sorting }) =>
      expect(parseSorting(serializeSorting(sorting))).toEqual(sorting)
    )
  })
})
