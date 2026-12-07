import { describe, it, expect, vi } from "vitest"
// The routes hand themselves over to routeTitles when they are imported.
import "../router"
import { getTitledRoutes } from "../routeTitles"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const titles = (pathname: string) =>
  getTitledRoutes(pathname).map(({ title, href }) => [title, href])

describe("the titles of the routes", () => {
  it("gives the path to a page, from the start page down", () => {
    expect(titles("/zaken/12")).toEqual([
      ["Home", "/"],
      ["Zakenoverzicht", "/zaken"],
      ["Zaakdetails", "/zaken/12"]
    ])
    expect(titles("/vve/7/woningen")).toEqual([
      ["Home", "/"],
      ["VvE-overzicht", "/vve"],
      ["VvE-details", "/vve/7"],
      ["Woningen", "/vve/7/woningen"]
    ])
    expect(titles("/vve/7/zaken/nieuw")).toEqual([
      ["Home", "/"],
      ["VvE-overzicht", "/vve"],
      ["VvE-details", "/vve/7"],
      ["Nieuwe zaak aanmaken", "/vve/7/zaken/nieuw"]
    ])
  })

  it("puts the overviews directly below the start page", () => {
    expect(titles("/zaken")).toEqual([
      ["Home", "/"],
      ["Zakenoverzicht", "/zaken"]
    ])
    expect(titles("/taken")).toEqual([
      ["Home", "/"],
      ["Takenoverzicht", "/taken"]
    ])
    expect(titles("/adres/0363010000000001")).toEqual([
      ["Home", "/"],
      ["VvE-details", "/adres/0363010000000001"]
    ])
  })

  it("has no title for an unknown path", () => {
    expect(titles("/bestaat/niet")).toEqual([["Home", "/"]])
  })
})
