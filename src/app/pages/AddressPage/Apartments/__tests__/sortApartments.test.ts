import { describe, it, expect } from "vitest"
import {
  defaultSorting,
  parseSorting,
  serializeSorting,
  sortApartments,
  sortingOptions
} from "../sortApartments"

type Apartment = components["schemas"]["Apartment"]

const apartment = (fields: Partial<Apartment>) => fields as Apartment

describe("sortApartments", () => {
  it("sorts on the address: street, number, letter, addition", () => {
    const apartments = [
      apartment({ straatnaam: "Amstel", huisnummer: 10 }),
      apartment({ straatnaam: "Amstel", huisnummer: 2, huisletter: "A" }),
      apartment({ straatnaam: "Zeedijk", huisnummer: 1 }),
      apartment({ straatnaam: "Amstel", huisnummer: 2 }),
      apartment({
        straatnaam: "Amstel",
        huisnummer: 2,
        huisnummertoevoeging: "1"
      })
    ]

    const addresses = sortApartments(apartments, defaultSorting).map(
      (a) =>
        `${a.straatnaam} ${a.huisnummer}${a.huisletter ?? ""}${a.huisnummertoevoeging ? `-${a.huisnummertoevoeging}` : ""}`
    )

    expect(addresses).toEqual([
      "Amstel 2",
      "Amstel 2-1",
      "Amstel 2A",
      "Amstel 10",
      "Zeedijk 1"
    ])
  })

  it("puts the ones without an owner last, in both orders", () => {
    const apartments = [
      apartment({ eigenaar_naam: "" }),
      apartment({ eigenaar_naam: "Bakker" }),
      apartment({ eigenaar_naam: "De Vries" })
    ]
    const names = (order: "ASCEND" | "DESCEND") =>
      sortApartments(apartments, { dataIndex: "eigenaar_naam", order }).map(
        (a) => a.eigenaar_naam
      )

    expect(names("ASCEND")).toEqual(["Bakker", "De Vries", ""])
    expect(names("DESCEND")).toEqual(["De Vries", "Bakker", ""])
  })

  it("sorts on the name within an owner type, then on the address", () => {
    const apartments = [
      apartment({
        huisnummer: 1,
        eigenaar_type: "Corporatie",
        eigenaar_naam: "Stichting"
      }),
      apartment({ huisnummer: 2, eigenaar_type: "Corporatie" }),
      apartment({ huisnummer: 3, eigenaar_type: "Natuurlijk persoon" }),
      apartment({
        huisnummer: 4,
        eigenaar_type: "Corporatie",
        eigenaar_naam: "Stichting"
      })
    ]

    const numbers = sortApartments(apartments, {
      dataIndex: "eigenaar_type",
      order: "ASCEND"
    }).map((a) => a.huisnummer)

    expect(numbers).toEqual([1, 4, 2, 3])
  })

  it("keeps every option in the URL, the default as nothing", () => {
    expect(serializeSorting(defaultSorting)).toBe("")
    sortingOptions.forEach(({ sorting }) =>
      expect(parseSorting(serializeSorting(sorting))).toEqual(sorting)
    )
    expect(parseSorting("-kleur")).toEqual(defaultSorting)
  })
})
