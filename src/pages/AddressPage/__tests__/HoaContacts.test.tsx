import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/api/queryClient"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { OPTIONS_ROLE_FUNCTIONS } from "@/pages/CaseCreatePage/formOptions"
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

const fillIn = (label: string | RegExp, value: string) =>
  fireEvent.change(inDialog().getByLabelText(label), { target: { value } })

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
  })

  afterEach(() => vi.unstubAllGlobals())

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
    click("Wijzig Anna")
    await fillInName("Bea", "Opslaan")

    expect(await screen.findByText("Contactpersoon opgeslagen")).toBeVisible()
    await waitFor(() => expect(names()).toEqual(["Bea", "Zeynep"]))
    expect(openDialog()).toBeNull()
  })

  it("keeps what was filled in when saving failed", async () => {
    // Another error than above: the same one gives no second toast right away.
    failWith = 403
    await renderContacts()
    click("Wijzig Anna")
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

  it("asks for the function only when it is another one", async () => {
    await renderContacts()
    // The function of Anna ("Voorzitter") is not in the list.
    click("Wijzig Anna")
    const save = inDialog().getByRole("button", { name: "Opslaan" })
    expect(inDialog().getByLabelText("Specificeer functie")).toHaveValue(
      "Voorzitter"
    )
    fillIn("Specificeer functie", "")
    expect(await screen.findByText("Vul een functie in.")).toBeInTheDocument()
    expect(save).toBeDisabled()

    // Hidden, so what is wrong with it does not count.
    const role = OPTIONS_ROLE_FUNCTIONS[0].value
    fillIn("Functie in VvE", role)
    await waitFor(() => expect(save).toBeEnabled())
    expect(inDialog().queryByLabelText("Specificeer functie")).toBeNull()

    fireEvent.click(save)
    await screen.findByText("Contactpersoon opgeslagen")
    expect(JSON.parse(calls("POST")[0][1].body as string)).toEqual({
      contacts: [
        {
          id: 1,
          fullname: "Anna",
          email: "vve@example.com",
          phone: "0612345678",
          role,
          is_primary: false,
          course_date: null
        }
      ]
    })
  })

  it("says what is wrong with an address or number", async () => {
    await renderContacts()
    click("Wijzig Anna")
    fillIn("E-mail", "geen-adres")
    fillIn("Telefoon", "12")

    expect(
      await screen.findByText("Dit is geen geldig e-mailadres.")
    ).toBeInTheDocument()
    expect(
      await screen.findByText("Dit is geen geldig telefoonnummer.")
    ).toBeInTheDocument()
  })

  it("says at once what is wrong with an existing contact, not with a new one", async () => {
    contacts[0].phone = "06-12345678"
    await renderContacts()
    click("Wijzig Anna")
    expect(
      await screen.findByText("Dit is geen geldig telefoonnummer.")
    ).toBeInTheDocument()

    fireEvent.click(inDialog().getByRole("button", { name: "Annuleren" }))
    await waitFor(() => expect(openDialog()).toBeNull())
    click("Contactpersoon toevoegen")
    await waitFor(() =>
      expect(
        inDialog().getByRole("button", { name: "Toevoegen" })
      ).toBeDisabled()
    )
    expect(screen.queryByText("Vul een naam in.")).toBeNull()
  })
})
