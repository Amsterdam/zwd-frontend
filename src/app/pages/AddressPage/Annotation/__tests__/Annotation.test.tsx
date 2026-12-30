import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "app/api/queryClient"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { Annotation } from "../Annotation"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

let annotation: string
let failMutations: boolean
const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
  if (init.method === "PATCH") {
    if (failMutations) return new Response("", { status: 500 })
    annotation = JSON.parse(init.body as string).annotation
  }
  return new Response(JSON.stringify({ id: 7, annotation }))
})

const saveNew = async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <Annotation hoaId={7} />
      </ToastProvider>
    </QueryClientProvider>
  )
  await screen.findByText("Oud")
  fireEvent.click(
    screen.getByRole("button", { name: "Aantekeningen bewerken" })
  )
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Nieuw" } })
  const save = screen.getByRole("button", { name: "Opslaan" })
  await waitFor(() => expect(save).toBeEnabled())
  fireEvent.click(save)
}

describe("Annotation", () => {
  beforeEach(() => {
    annotation = "Oud"
    failMutations = false
    queryClient.clear()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("shows the new annotation as soon as the form is gone", async () => {
    await saveNew()

    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull())
    expect(screen.getByText("Nieuw")).toBeVisible()
    expect(screen.queryByText("Oud")).toBeNull()
    expect(await screen.findByText("Aantekening opgeslagen")).toBeVisible()
  })

  it("keeps the text when saving failed", async () => {
    failMutations = true
    await saveNew()

    expect(await screen.findByText("Oeps, iets ging mis!")).toBeVisible()
    expect(screen.getByRole("textbox")).toHaveValue("Nieuw")
  })
})
