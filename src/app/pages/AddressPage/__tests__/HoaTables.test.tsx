import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { HoaCases } from "../HoaCases"
import { HoaContacts } from "../HoaContacts"
import { HoaOwners } from "../HoaOwners"

vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationCases: () => [
    [
      { id: 1, prefixed_dossier_id: "ZWD-1", status: "Afgesloten" },
      { id: 3, prefixed_dossier_id: "ZWD-3", status: "Nieuw" },
      { id: 2, prefixed_dossier_id: "ZWD-2", status: "Nieuw" },
      { id: 4, prefixed_dossier_id: "ZWD-4", status: "Gearchiveerd" }
    ],
    { isBusy: false }
  ],
  useHomeownerAssociationContacts: () => [
    [
      { id: 1, fullname: "Zeynep", email: "z@example.com" },
      { id: 2, fullname: "Anna", email: "a@example.com" }
    ],
    { isBusy: false }
  ]
}))

// The actions in a row are tested on their own.
vi.mock("../AddHoaContact/AddHoaContact", () => ({ default: () => null }))
vi.mock("../EditHoaContact/EditHoaContact", () => ({ default: () => null }))
vi.mock("../DeleteHoaContact/DeleteHoaContact", () => ({
  default: () => null
}))
vi.mock("app/components/CopyEmailButton/CopyEmailButton", () => ({
  CopyEmailButton: () => null
}))

const renderInRouter = (element: React.ReactNode) =>
  render(
    <RouterProvider router={createMemoryRouter([{ path: "/", element }])} />
  )

// The first cell of each row of a table.
const firstCells = (table: HTMLElement) =>
  within(table)
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent)

describe("the tables of a HOA", () => {
  it("shows the cases with the newest first, without sorting headers", () => {
    renderInRouter(<HoaCases hoaId={7} />)

    const [open, closed] = screen.getAllByRole("table")
    expect(firstCells(open)).toEqual(["ZWD-3", "ZWD-2"])
    expect(firstCells(closed)).toEqual(["ZWD-4", "ZWD-1"])
    expect(screen.queryByRole("button", { name: /^ID/ })).toBeNull()
  })

  it("shows the contacts by name", () => {
    renderInRouter(<HoaContacts hoaId={7} />)

    expect(firstCells(screen.getByRole("table"))).toEqual(["Anna", "Zeynep"])
  })

  it("links to the owners per apartment, as a link and not a button", () => {
    const hoa = {
      id: 7,
      number_of_apartments: 10,
      owners: []
    } as unknown as components["schemas"]["HomeownerAssociation"]
    renderInRouter(<HoaOwners hoa={hoa} />)

    expect(
      screen.getByRole("link", { name: "Bekijk eigenaren per woning" })
    ).toHaveAttribute("href", "/vve/7/woningen")
    expect(screen.queryByRole("button")).toBeNull()
  })
})
