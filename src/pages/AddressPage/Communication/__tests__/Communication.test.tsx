import { StrictMode } from "react"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import dayjs from "dayjs"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/api/queryClient"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import Communication from ".."

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ user: undefined })
}))

type Note = { id: number; note: string; author_name: string; date: string }

// A small API: the real hooks and query client are tested, only fetch is not real.
let notes: Note[]
let failMutations: boolean
let holdMutation: Promise<void> | undefined
const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
  if (init.method === "GET") return new Response(JSON.stringify(notes))
  await holdMutation
  if (failMutations) return new Response("", { status: 500 })

  const data = init.body ? JSON.parse(init.body as string) : undefined
  const id = Number(/communication-notes\/(\d+)\/$/.exec(url)?.[1])
  if (init.method === "DELETE") {
    notes = notes.filter((note) => note.id !== id)
    return new Response(null, { status: 204 })
  }
  if (init.method === "PATCH") {
    notes = notes.map((note) => (note.id === id ? { ...note, ...data } : note))
  } else {
    notes = [...notes, { id: 99, ...data }]
  }
  return new Response(JSON.stringify(data))
})

const openDialogs = () => document.querySelectorAll("dialog[open]")

const calls = (method: string) =>
  fetchMock.mock.calls.filter(([, init]) => init.method === method)

const dialog = (name: string) =>
  screen
    .getByRole("heading", { name, hidden: true })
    .closest("dialog") as HTMLElement
const button = (name: string, inDialog: string) =>
  within(dialog(inDialog)).getByRole("button", { name, hidden: true })
const field = (label: RegExp, inDialog: string) =>
  within(dialog(inDialog)).getByLabelText(label)

const renderNotes = async (count = 1) => {
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <Communication hoaId={7} />
      </ToastProvider>
    </QueryClientProvider>
  )
  await screen.findByRole("heading", { name: `Contactmeldingen (${count})` })
}

const NEW = "Nieuwe contactmelding"
const EDIT = "Wijzig contactmelding"

// The dialog of a form is only on the page while it is open.
const openForm = async (inDialog: string) => {
  const opener = screen.getByRole("button", {
    name: inDialog === NEW ? "Contactmelding toevoegen" : EDIT
  })
  opener.focus()
  // The form checks itself when it appears.
  await act(async () => void fireEvent.click(opener))
  return opener
}

const fillIn = async (inDialog: string, okText: string) => {
  fireEvent.change(field(/Naam/, inDialog), {
    target: { value: "Jan" }
  })
  fireEvent.change(field(/Notitie/, inDialog), {
    target: { value: "Teruggebeld" }
  })
  await waitFor(() => expect(button(okText, inDialog)).toBeEnabled())
}

describe("Communication", () => {
  beforeEach(() => {
    notes = [
      { id: 1, note: "Gebeld", author_name: "Piet", date: "2026-01-01T10:00Z" }
    ]
    failMutations = false
    holdMutation = undefined
    queryClient.clear()
    fetchMock.mockClear()
    vi.stubGlobal("fetch", fetchMock)
    // jsdom has no showModal() and close() for a dialog. As in a browser: the
    // focus goes back, and there is a close event a moment later.
    const openers = new Map<HTMLDialogElement, Element | null>()
    HTMLDialogElement.prototype.showModal = function () {
      openers.set(this, document.activeElement)
      this.setAttribute("open", "")
    }
    HTMLDialogElement.prototype.close = function () {
      if (!this.hasAttribute("open")) return
      this.removeAttribute("open")
      ;(openers.get(this) as HTMLElement | null)?.focus()
      setTimeout(() => fireEvent(this, new Event("close")))
    }
  })

  afterEach(() => {
    // First: a dialog that is still open is closed when it goes away.
    cleanup()
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal")
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close")
  })

  it("fills in the date: today for a new note, else the date of the note", async () => {
    await renderNotes()

    await openForm(NEW)
    expect(field(/Datum/, NEW)).toHaveValue(dayjs().format("YYYY-MM-DD"))
    fireEvent.click(button("Annuleren", NEW))
    await waitFor(() => expect(screen.queryByText(NEW)).toBeNull())

    await openForm(EDIT)
    expect(field(/Datum/, EDIT)).toHaveValue("2026-01-01")
  })

  it("gets the notes once for the heading and the table", async () => {
    await renderNotes()

    expect(screen.getByRole("cell", { name: "Gebeld" })).toBeVisible()
    expect(calls("GET")).toHaveLength(1)
  })

  it("adds a note once, shows it and empties the form", async () => {
    let release = () => {}
    holdMutation = new Promise((resolve) => (release = resolve))
    await renderNotes()
    const opener = await openForm(NEW)
    await fillIn(NEW, "Toevoegen")
    fireEvent.click(button("Toevoegen", NEW))

    // No second note by clicking again while the request is busy.
    await waitFor(() => expect(button("Toevoegen", NEW)).toBeDisabled())
    fireEvent.click(button("Toevoegen", NEW))
    release()

    expect(await screen.findByText("Contactmelding toegevoegd")).toBeVisible()
    expect(
      await screen.findByRole("heading", { name: "Contactmeldingen (2)" })
    ).toBeVisible()
    expect(calls("POST")).toHaveLength(1)
    expect(openDialogs()).toHaveLength(0)
    expect(opener).toHaveFocus()
    await openForm(NEW)
    expect(field(/Notitie/, NEW)).toHaveValue("")
  })

  it("says what is wrong with a field, and can not be sent then", async () => {
    await renderNotes()
    await openForm(EDIT)
    await waitFor(() => expect(button("Opslaan", EDIT)).toBeEnabled())
    for (const [label, message] of [
      [/Datum/, "Vul een datum in."],
      [/Naam/, "Vul een naam in."],
      [/Notitie/, "Vul een notitie in."]
    ] as const) {
      fireEvent.change(field(label, EDIT), { target: { value: "" } })
      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(field(label, EDIT)).toHaveAccessibleDescription(
        expect.stringContaining(message)
      )
    }
    expect(button("Opslaan", EDIT)).toBeDisabled()
  })

  it("has a submit button that belongs to the form, for Enter", async () => {
    await renderNotes()
    await openForm(NEW)

    const submit = button("Toevoegen", NEW) as HTMLButtonElement
    expect(submit).toHaveAttribute("type", "submit")
    expect(submit.form).toBe(field(/Naam/, NEW).closest("form"))
  })

  it("stays open in StrictMode, which closes and opens it once", async () => {
    render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <Communication hoaId={7} />
          </ToastProvider>
        </QueryClientProvider>
      </StrictMode>
    )
    await screen.findByRole("heading", { name: "Contactmeldingen (1)" })
    await openForm(NEW)
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(openDialogs()).toHaveLength(1)
  })

  it("changes a note", async () => {
    await renderNotes()
    await openForm(EDIT)
    await fillIn(EDIT, "Opslaan")
    fireEvent.click(button("Opslaan", EDIT))

    expect(await screen.findByText("Contactmelding opgeslagen")).toBeVisible()
    expect(
      await screen.findByRole("cell", { name: "Teruggebeld" })
    ).toBeVisible()
  })

  it("deletes a note, with a toast although its row is gone", async () => {
    await renderNotes()
    fireEvent.click(button("Verwijderen", "Contactmelding verwijderen"))

    expect(await screen.findByText("Contactmelding verwijderd")).toBeVisible()
    expect(
      await screen.findByRole("heading", { name: "Contactmeldingen (0)" })
    ).toBeVisible()
  })

  it("closes the dialog after deleting, also with a note below it", async () => {
    notes.push({
      id: 2,
      note: "Gemaild",
      author_name: "Kees",
      date: "2025-01-01T10:00Z"
    })
    let release = () => {}
    holdMutation = new Promise((resolve) => (release = resolve))
    await renderNotes(2)
    fireEvent.click(
      screen.getAllByRole("button", { name: "Verwijder contactmelding" })[0]
    )
    expect(openDialogs()).toHaveLength(1)
    const confirm = within(openDialogs()[0] as HTMLElement).getByRole(
      "button",
      {
        name: "Verwijderen"
      }
    )
    fireEvent.click(confirm)

    // Not twice, and the dialog stays open until the note is deleted.
    await waitFor(() => expect(confirm).toBeDisabled())
    fireEvent.click(confirm)
    expect(openDialogs()).toHaveLength(1)
    release()

    await screen.findByRole("heading", { name: "Contactmeldingen (1)" })
    expect(openDialogs()).toHaveLength(0)
    expect(calls("DELETE")).toHaveLength(1)
    expect(notes.map((note) => note.id)).toEqual([2])
  })

  it("shows one error and keeps what was filled in when it failed", async () => {
    failMutations = true
    await renderNotes()
    await openForm(NEW)
    await fillIn(NEW, "Toevoegen")
    fireEvent.click(button("Toevoegen", NEW))

    expect(await screen.findAllByText("Oeps, iets ging mis!")).toHaveLength(1)
    expect(screen.queryByText("Contactmelding toegevoegd")).toBeNull()
    expect(openDialogs()).toHaveLength(1)
    expect(field(/Notitie/, NEW)).toHaveValue("Teruggebeld")
    expect(calls("GET")).toHaveLength(1)
  })
})
