import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/api/queryClient"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { Annotation } from "../Annotation"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

let annotation: string | null
let failMutations: boolean
const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
  if (init.method === "PATCH") {
    if (failMutations) return new Response("", { status: 500 })
    annotation = JSON.parse(init.body as string).annotation
  }
  return new Response(JSON.stringify({ id: 7, annotation }))
})

const renderAnnotation = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <Annotation hoaId={7} />
      </ToastProvider>
    </QueryClientProvider>
  )

const save = async (value: string) => {
  renderAnnotation()
  await screen.findByText("Oud")
  fireEvent.click(
    screen.getByRole("button", { name: "Aantekeningen bewerken" })
  )
  fireEvent.change(screen.getByRole("textbox"), { target: { value } })
  fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))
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
    await save("Nieuw")

    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull())
    expect(screen.getByText("Nieuw")).toBeVisible()
    expect(screen.queryByText("Oud")).toBeNull()
    expect(await screen.findByText("Aantekening opgeslagen")).toBeVisible()
  })

  it("keeps the text when saving failed", async () => {
    failMutations = true
    await save("Nieuw")

    expect(await screen.findByText("Oeps, iets ging mis!")).toBeVisible()
    expect(screen.getByRole("textbox")).toHaveValue("Nieuw")
  })

  it("asks before it deletes the annotation", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)
    await save(" ")

    expect(await screen.findByText("Aantekening verwijderd")).toBeVisible()
    expect(confirm).toHaveBeenCalledOnce()
    expect(annotation).toBeNull()
    confirm.mockRestore()
  })

  it("does not save a new annotation without text", async () => {
    annotation = null
    renderAnnotation()
    fireEvent.click(
      await screen.findByRole("button", { name: "Aantekening toevoegen" })
    )
    expect(screen.queryByText("(niet verplicht)")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))

    expect(
      await screen.findByRole("link", { name: "Vul een aantekening in." })
    ).toBeInTheDocument()
    fireEvent.change(screen.getByRole("textbox", { name: "Aantekening" }), {
      target: { value: "Eerste" }
    })
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))
    expect(await screen.findByText("Aantekening opgeslagen")).toBeVisible()
    expect(annotation).toBe("Eerste")
  })
})
