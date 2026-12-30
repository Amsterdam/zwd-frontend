import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "app/api/queryClient"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { OPTIONS_ROLE_FUNCTIONS } from "app/pages/CaseCreatePage/formOptions"
import { HoaContacts } from "../HoaContacts"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

type Contact = { id: number; fullname: string; [key: string]: unknown }

// A small API: only fetch is not real.
let contacts: Contact[]
let failWith: number | undefined
const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
  if (init.method === "GET") return new Response(JSON.stringify(contacts))
  if (failWith) return new Response("", { status: failWith })
  if (init.method === "DELETE") {
    const id = Number(/delete-contact\/(\d+)\/$/.exec(url)?.[1])
    contacts = contacts.filter((contact) => contact.id !== id)
    return new Response(null, { status: 204 })
  }
  const [saved] = JSON.parse(init.body as string).contacts
  contacts = [
    ...contacts.filter(({ id }) => id !== saved.id),
    { id: 99, ...saved }
  ]
  return new Response("[]")
})
const calls = (method: string) =>
  fetchMock.mock.calls.filter(([, init]) => init.method === method)

const openDialog = () =>
  document.querySelector("dialog[open]") as HTMLElement | null
const inDialog = () => within(openDialog()!)
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }))
const names = () =>
  within(screen.getByRole("table"))
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent)

const renderContacts = async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <HoaContacts hoaId={7} />
      </ToastProvider>
    </QueryClientProvider>
  )
  await screen.findByRole("heading", { name: "Contactpersonen (2)" })
}

const fillInName = async (name: string, okText: string) => {
  fireEvent.change(inDialog().getByLabelText("Naam"), {
    target: { value: name }
  })
  const ok = inDialog().getByRole("button", { name: okText })
  await waitFor(() => expect(ok).toBeEnabled())
  fireEvent.click(ok)
}

describe("HoaContacts", () => {
  beforeEach(() => {
    const contact = {
      email: "vve@example.com",
      phone: "0612345678",
      role: "Voorzitter"
    }
    contacts = [
      { ...contact, id: 1, fullname: "Anna" },
      { ...contact, id: 2, fullname: "Zeynep" }
    ]
    failWith = undefined
    queryClient.clear()
    fetchMock.mockClear()
    vi.stubGlobal("fetch", fetchMock)
    // jsdom has no showModal() and close() for a dialog.
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "")
    }
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open")
    }
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal")
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close")
  })

  it("deletes one contact and closes the dialog, not showing the next", async () => {
    await renderContacts()
    click("Verwijder Anna")
    fireEvent.click(inDialog().getByRole("button", { name: "Verwijderen" }))

    await screen.findByRole("heading", { name: "Contactpersonen (1)" })
    expect(screen.getByText("Contactpersoon verwijderd")).toBeVisible()
    expect(openDialog()).toBeNull()
    expect(names()).toEqual(["Zeynep"])
    expect(calls("DELETE")).toHaveLength(1)
  })

  it("keeps the dialog open with one error when deleting failed", async () => {
    failWith = 500
    await renderContacts()
    click("Verwijder Anna")
    fireEvent.click(inDialog().getByRole("button", { name: "Verwijderen" }))

    expect(await screen.findAllByText("Oeps, iets ging mis!")).toHaveLength(1)
    expect(screen.queryByText("Contactpersoon verwijderd")).toBeNull()
    expect(openDialog()).not.toBeNull()
  })

  it("changes a contact", async () => {
    await renderContacts()
    click("Bewerk Anna")
    await fillInName("Bea", "Opslaan")

    expect(await screen.findByText("Contactpersoon opgeslagen")).toBeVisible()
    await waitFor(() => expect(names()).toEqual(["Bea", "Zeynep"]))
    expect(openDialog()).toBeNull()
  })

  it("keeps what was filled in when saving failed", async () => {
    // Another error than above: the same one gives no second toast right away.
    failWith = 403
    await renderContacts()
    click("Bewerk Anna")
    await fillInName("Bea", "Opslaan")

    expect(await screen.findByText("Toegang geweigerd!")).toBeVisible()
    expect(inDialog().getByLabelText("Naam")).toHaveValue("Bea")
  })

  it("adds a contact and empties the form for the next one", async () => {
    await renderContacts()
    click("Contactpersoon toevoegen")
    for (const [label, value] of [
      ["E-mail", "m@example.com"],
      ["Telefoon", "0612345678"],
      ["Functie in VvE", OPTIONS_ROLE_FUNCTIONS[0].value]
    ]) {
      fireEvent.change(inDialog().getByLabelText(label), { target: { value } })
    }
    await fillInName("Mo", "Toevoegen")

    await screen.findByRole("heading", { name: "Contactpersonen (3)" })
    expect(names()).toEqual(["Anna", "Mo", "Zeynep"])
    click("Contactpersoon toevoegen")
    expect(inDialog().getByLabelText("Naam")).toHaveValue("")
  })
})
