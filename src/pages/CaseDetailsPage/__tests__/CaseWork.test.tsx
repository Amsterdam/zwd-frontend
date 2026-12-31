import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { createMemoryRouter, RouterProvider } from "react-router"
import { queryClient } from "@/api/queryClient"
import { queryKeys } from "@/api/queryKeys"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import CaseWork from "../CaseWork"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))
vi.mock("@/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useDecodedToken: () => ({ unique_name: "jan" })
}))

type Item = { id: number; name: string; [key: string]: unknown }

// A small API: only fetch is not real.
let tasks: Item[]
let documents: Item[]
let holdMutation: Promise<void> | undefined
let failure: { status: number; body: string } | undefined
const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
  const json = (value: unknown) => new Response(JSON.stringify(value))
  if (init.method === "GET") {
    if (url.endsWith("/workflows/")) return json([{ id: 1, tasks }])
    if (url.endsWith("/documents/")) return json(documents)
    if (url.includes("/download/")) return new Response("", { status: 404 })
    if (url.endsWith("/processes/")) return json([{ id: 4, name: "Extra" }])
    return json({})
  }
  await holdMutation
  if (failure) return new Response(failure.body, { status: failure.status })
  if (url.endsWith("/generic-tasks/complete/")) {
    const { case_user_task_id } = JSON.parse(init.body as string)
    tasks = tasks.filter(({ id }) => String(id) !== case_user_task_id)
  } else if (url.endsWith("/processes/start/")) {
    tasks = [...tasks, { id: 3, name: "Extra", due_date: "2026-12-30" }]
  } else if (init.method === "DELETE") {
    const id = Number(/documents\/(\d+)\/$/.exec(url)?.[1])
    documents = documents.filter((document) => document.id !== id)
    return new Response(null, { status: 204 })
  } else if (init.method === "PATCH") {
    const { name } = JSON.parse(init.body as string)
    documents = documents.map((document, index) =>
      index === 0 ? { ...document, name } : document
    )
  } else {
    const name = (init.body as FormData).get("name") as string
    documents = [
      ...documents,
      { id: 9, case: 12, name, document: name, created: "2025-01-01" }
    ]
  }
  return json({})
})
const changes = () =>
  fetchMock.mock.calls.filter(([, init]) => init.method !== "GET")

const openDialog = () =>
  document.querySelector("dialog[open]") as HTMLElement | null
const inDialog = () => within(openDialog()!)
const submit = async (name: string) => {
  const button = inDialog().getByRole("button", { name })
  await waitFor(() => expect(button).toBeEnabled())
  fireEvent.click(button)
}

const renderWork = (search = "") => {
  const router = createMemoryRouter(
    [{ path: "/zaken/:caseId", element: <CaseWork caseId={12} /> }],
    { initialEntries: [`/zaken/12${search}`] }
  )
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  )
}

const chooseFile = (name: string) =>
  fireEvent.change(openDialog()!.querySelector('input[type="file"]')!, {
    target: { files: [new File(["x"], name)] }
  })

describe("CaseWork", () => {
  beforeEach(() => {
    tasks = [
      { id: 1, name: "Beoordelen", due_date: "2026-12-01" },
      { id: 2, name: "Versturen", due_date: "2026-12-02" }
    ]
    documents = [
      { id: 5, case: 12, name: "a.zip", document: "a.zip", created: "2026-02" },
      { id: 6, case: 12, name: "b.zip", document: "b.zip", created: "2026-01" }
    ]
    failure = undefined
    holdMutation = undefined
    queryClient.clear()
    fetchMock.mockClear()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("completes a task, once, and does not show the next one in its dialog", async () => {
    const overview = queryKeys.tasks.list({ page: 1 })
    queryClient.setQueryData(overview, { count: 2 })
    renderWork()
    await screen.findByRole("cell", { name: "Beoordelen" })
    fireEvent.click(screen.getAllByRole("link", { name: "Taak uitvoeren" })[0])
    fireEvent.click(inDialog().getByRole("checkbox"))
    await submit("Taak uitvoeren")

    await waitFor(() =>
      expect(screen.queryByRole("cell", { name: "Beoordelen" })).toBeNull()
    )
    expect(screen.getByRole("cell", { name: "Versturen" })).toBeVisible()
    expect(openDialog()).toBeNull()
    expect(screen.getByText("Taak afgerond")).toBeVisible()
    expect(changes()).toHaveLength(1)
    expect(JSON.parse(changes()[0][1].body as string)).toEqual({
      case_user_task_id: "1",
      case: 12,
      variables: { completed: true }
    })
    // The overview is fetched again when it is shown.
    expect(queryClient.getQueryState(overview)?.isInvalidated).toBe(true)
  })

  it("keeps the dialog of a task open when completing it failed", async () => {
    failure = { status: 500, body: "" }
    renderWork()
    await screen.findByRole("cell", { name: "Beoordelen" })
    fireEvent.click(screen.getAllByRole("link", { name: "Taak uitvoeren" })[0])
    fireEvent.click(inDialog().getByRole("checkbox"))
    await submit("Taak uitvoeren")

    expect(await screen.findByText("Oeps, iets ging mis!")).toBeVisible()
    expect(inDialog().getByRole("checkbox")).toBeChecked()
    expect(screen.queryByText("Taak afgerond")).toBeNull()
  })

  it("still says that a task is completed when its dialog was closed", async () => {
    let release = () => {}
    holdMutation = new Promise((resolve) => (release = resolve))
    renderWork()
    await screen.findByRole("cell", { name: "Beoordelen" })
    fireEvent.click(screen.getAllByRole("link", { name: "Taak uitvoeren" })[0])
    fireEvent.click(inDialog().getByRole("checkbox"))
    await submit("Taak uitvoeren")
    await waitFor(() => expect(changes()).toHaveLength(1))
    fireEvent.click(inDialog().getByRole("button", { name: "Annuleren" }))
    await waitFor(() => expect(openDialog()).toBeNull())
    release()

    expect(await screen.findByText("Taak afgerond")).toBeVisible()
  })

  it("shows the action of the open tab beside the heading", async () => {
    renderWork()
    expect(screen.getByRole("heading", { name: "Behandeling" })).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Extra taak opvoeren" })
    ).toBeVisible()

    fireEvent.click(screen.getByRole("tab", { name: "Documenten" }))
    expect(
      await screen.findByRole("button", { name: "Document toevoegen" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Extra taak opvoeren" })
    ).toBeNull()

    fireEvent.click(screen.getByRole("tab", { name: "Processen" }))
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Document toevoegen" })
      ).toBeNull()
    )
  })

  it("adds an extra task", async () => {
    renderWork()
    await screen.findByRole("cell", { name: "Beoordelen" })
    fireEvent.click(screen.getByRole("button", { name: "Extra taak opvoeren" }))
    await inDialog().findByRole("option", { name: "Extra" })
    fireEvent.change(inDialog().getByRole("combobox"), {
      target: { value: "4" }
    })
    await submit("Extra taak opvoeren")

    expect(await screen.findByRole("cell", { name: "Extra" })).toBeVisible()
    expect(screen.getByText("Extra taak opgevoerd")).toBeVisible()
    expect(openDialog()).toBeNull()
  })

  it("deletes one document and closes the dialog", async () => {
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(
      screen.getAllByRole("button", { name: "Verwijder document" })[0]
    )
    await submit("Verwijderen")

    await waitFor(() =>
      expect(screen.queryByRole("cell", { name: "a.zip" })).toBeNull()
    )
    expect(openDialog()).toBeNull()
    expect(screen.getByRole("cell", { name: "b.zip" })).toBeVisible()
    expect(changes()).toHaveLength(1)
  })

  it("renames a document", async () => {
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(
      screen.getAllByRole("button", { name: "Wijzig naam document" })[0]
    )
    fireEvent.change(inDialog().getByLabelText("Naam van het document"), {
      target: { value: "nieuw.zip" }
    })
    await submit("Opslaan")

    expect(await screen.findByRole("cell", { name: "nieuw.zip" })).toBeVisible()
    expect(openDialog()).toBeNull()
  })

  it("uploads a document as form data", async () => {
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(screen.getByRole("button", { name: "Document toevoegen" }))
    chooseFile("c.zip")
    await submit("Toevoegen")

    expect(await screen.findByRole("cell", { name: "c.zip" })).toBeVisible()
    const body = changes()[0][1].body as FormData
    expect(body.get("case")).toBe("12")
    expect((body.get("document") as File).name).toBe("c.zip")
  })

  it("does not upload a file that is too large", async () => {
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(screen.getByRole("button", { name: "Document toevoegen" }))
    const file = new File(["x"], "groot.pdf")
    Object.defineProperty(file, "size", { value: 100 * 1024 * 1024 + 1 })
    fireEvent.change(
      inDialog().getByLabelText("Welk document wil je toevoegen?"),
      { target: { files: [file] } }
    )

    expect(
      await screen.findByText("Kies een bestand van maximaal 100 MB.")
    ).toBeInTheDocument()
    expect(inDialog().getByRole("button", { name: "Toevoegen" })).toBeDisabled()
  })

  it("says why an upload failed, in one message", async () => {
    failure = {
      status: 400,
      body: '{"document":["MIME-type does not match file extension"]}'
    }
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(screen.getByRole("button", { name: "Document toevoegen" }))
    chooseFile("c.pdf")
    await submit("Toevoegen")

    expect(await screen.findByText("Document niet toegevoegd")).toBeVisible()
    expect(screen.getByText(/past niet bij de extensie/)).toBeVisible()
    expect(screen.queryByText("Oeps, iets ging mis!")).toBeNull()
    expect(openDialog()).not.toBeNull()
  })

  it("says that downloading a document failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    renderWork("?tab=documenten")
    await screen.findByRole("cell", { name: "a.zip" })
    fireEvent.click(
      screen.getAllByRole("button", { name: "Download document" })[0]
    )

    expect(await screen.findByText("Document niet gedownload")).toBeVisible()
    // The button is back, to try again.
    expect(
      screen.getAllByRole("button", { name: "Download document" })
    ).toHaveLength(2)
    vi.mocked(console.error).mockRestore()
  })
})
