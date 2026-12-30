import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import dayjs from "dayjs"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "app/api/queryClient"
import { ToastProvider } from "app/components/toasts/ToastProvider"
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

const closeMock = vi.fn(function (this: HTMLDialogElement) {
  this.removeAttribute("open")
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
// Not by label: the fields of the dialogs on this page have the same ids, so a
// label can belong to the field in another dialog.
const field = (name: string, inDialog: string) =>
  dialog(inDialog).querySelector(`[name="${name}"]`) as HTMLElement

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

const fillIn = async (inDialog: string, okText: string) => {
  fireEvent.change(field("author_name", inDialog), {
    target: { value: "Jan" }
  })
  fireEvent.change(field("note", inDialog), {
    target: { value: "Teruggebeld" }
  })
  await waitFor(() => expect(button(okText, inDialog)).toBeEnabled())
}

const NEW = "Nieuwe contactmelding"
const EDIT = "Wijzig contactmelding"

describe("Communication", () => {
  beforeEach(() => {
    notes = [
      { id: 1, note: "Gebeld", author_name: "Piet", date: "2026-01-01T10:00Z" }
    ]
    failMutations = false
    holdMutation = undefined
    queryClient.clear()
    fetchMock.mockClear()
    closeMock.mockClear()
    vi.stubGlobal("fetch", fetchMock)
    // jsdom has no showModal() and close() for a dialog.
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "")
    }
    HTMLDialogElement.prototype.close = closeMock
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal")
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close")
  })

  it("fills in the date: today for a new note, else the date of the note", async () => {
    await renderNotes()

    expect(field("date", NEW)).toHaveValue(dayjs().format("YYYY-MM-DD"))
    expect(field("date", EDIT)).toHaveValue("2026-01-01")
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
    expect(closeMock).toHaveBeenCalledOnce()
    expect(field("note", NEW)).toHaveValue("")
  })

  it("changes a note", async () => {
    await renderNotes()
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
    await fillIn(NEW, "Toevoegen")
    fireEvent.click(button("Toevoegen", NEW))

    expect(await screen.findAllByText("Oeps, iets ging mis!")).toHaveLength(1)
    expect(screen.queryByText("Contactmelding toegevoegd")).toBeNull()
    expect(closeMock).not.toHaveBeenCalled()
    expect(field("note", NEW)).toHaveValue("Teruggebeld")
    expect(calls("GET")).toHaveLength(1)
  })
})
