import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "@/api/queryClient"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { TaskDialog } from "../TaskDialog"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const submitForm = vi.fn()
const submitFormFile = vi.fn()
const submitFormCaseClose = vi.fn()

// A small API: only fetch is not real.
let patchStatus: number
let holdPatch: Promise<void> | undefined
let legacyId: string | null
const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
  const json = (value: unknown) => new Response(JSON.stringify(value))
  if (init.method === "PATCH") {
    await holdPatch
    return new Response('{"advisor":3}', { status: patchStatus })
  }
  if (url.includes("advisors")) return json([{ id: 3, name: "Jan" }])
  if (url.includes("reason")) {
    return json([
      { id: 1, name: "Afgerond" },
      { id: 2, name: "Anders, vermeld in toelichting" }
    ])
  }
  return json({ id: 12, legacy_id: legacyId })
})
const patches = () =>
  fetchMock.mock.calls.filter(([, init]) => init.method === "PATCH")

const renderDialog = (form: FormItem[]) =>
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TaskDialog
          task={{ id: 1, name: "Beoordelen", form } as CustomCaseUserTask}
          caseId={12}
          onClose={() => {}}
          isPending={false}
          submitForm={submitForm}
          submitFormFile={submitFormFile}
          submitFormCaseClose={submitFormCaseClose}
        />
      </ToastProvider>
    </QueryClientProvider>
  )

const change = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const submit = async (name: string) => {
  const button = screen.getByRole("button", { name })
  await waitFor(() => expect(button).toBeEnabled())
  fireEvent.click(button)
}

describe("TaskDialog", () => {
  beforeEach(() => {
    patchStatus = 200
    holdPatch = undefined
    legacyId = null
    queryClient.clear()
    vi.clearAllMocks()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  describe("with an advisor", () => {
    const chooseAdvisor = async () => {
      const { unmount } = renderDialog([
        {
          type: "advisor",
          name: "form_add_advisor",
          label: "Adviseur",
          required: true
        }
      ])
      await screen.findByRole("option", { name: "Jan" })
      change("Adviseur", "3")
      await submit("Taak uitvoeren")
      await waitFor(() => expect(patches()).toHaveLength(1))
      return unmount
    }

    it("completes the task after the advisor is saved", async () => {
      await chooseAdvisor()

      await waitFor(() =>
        expect(submitForm).toHaveBeenCalledExactlyOnceWith({
          form_add_advisor: { value: "Jan" }
        })
      )
      expect(patches()[0][0]).toMatch(/\/cases\/12\/advisor\/$/)
      expect(patches()[0][1].body).toBe('{"advisor":3}')
    })

    it("completes the task too when the dialog is closed meanwhile", async () => {
      let release = () => {}
      holdPatch = new Promise((resolve) => (release = resolve))
      const unmount = await chooseAdvisor()
      unmount()
      release()

      await waitFor(() => expect(submitForm).toHaveBeenCalledOnce())
    })

    it("does not complete the task when saving the advisor failed", async () => {
      patchStatus = 500
      await chooseAdvisor()

      expect(await screen.findByText("Oeps, iets ging mis!")).toBeVisible()
      expect(submitForm).not.toHaveBeenCalled()
    })
  })

  it("sends the fields of the workflow that are filled in", async () => {
    renderDialog([
      { type: "date", name: "datum", label: "Datum", required: true },
      {
        type: "select",
        name: "keuze",
        label: "Keuze",
        required: true,
        options: [{ value: "ja", label: "Ja" }]
      },
      { type: "text", name: "uitleg", label: "Uitleg", required: false },
      { type: "shorttext", name: "kort", label: "Kort", required: true }
    ])
    expect(
      screen.getByRole("heading", { name: 'Taak "Beoordelen" uitvoeren' })
    ).toBeInTheDocument()
    change("Datum", "2026-01-02")
    change("Keuze", "ja")
    expect(
      screen.getByRole("button", { name: "Taak uitvoeren" })
    ).toBeDisabled()
    change("Kort", "x")
    await submit("Taak uitvoeren")

    await waitFor(() =>
      expect(submitForm).toHaveBeenCalledExactlyOnceWith({
        datum: { value: "2026-01-02" },
        keuze: { value: "ja" },
        kort: { value: "x" }
      })
    )
  })

  describe("that closes the case", () => {
    const form = [{ type: "close_case", name: "x", label: "x" }]

    it("asks for an explanation with another reason", async () => {
      renderDialog(form)
      fireEvent.click(await screen.findByLabelText(/^Anders/))
      change("Toelichting", "Omdat")
      await submit("Taak uitvoeren")

      await waitFor(() =>
        expect(submitFormCaseClose).toHaveBeenCalledExactlyOnceWith({
          reason: 2,
          description: "Omdat"
        })
      )
    })

    it("does not need or send it with a reason from the list", async () => {
      renderDialog(form)
      fireEvent.click(await screen.findByLabelText(/^Anders/))
      await screen.findByLabelText("Toelichting")
      expect(
        screen.getByRole("button", { name: "Taak uitvoeren" })
      ).toBeDisabled()
      fireEvent.click(screen.getByLabelText("Afgerond"))
      await submit("Taak uitvoeren")

      await waitFor(() =>
        expect(submitFormCaseClose).toHaveBeenCalledExactlyOnceWith({
          reason: 1,
          description: undefined
        })
      )
    })
  })

  describe("with a file", () => {
    const form = [
      { type: "file", name: "f", label: "Welk bestand?", required: true }
    ]

    it("sends the file", async () => {
      renderDialog(form)
      expect(
        screen.getByRole("button", { name: "Taak uitvoeren" })
      ).toBeDisabled()
      const file = new File(["x"], "a.pdf")
      fireEvent.change(screen.getByLabelText("Welk bestand?"), {
        target: { files: [file] }
      })
      await submit("Taak uitvoeren")

      await waitFor(() =>
        expect(submitFormFile).toHaveBeenCalledExactlyOnceWith(file)
      )
    })

    it("does not need a file for a migrated case", async () => {
      legacyId = "123"
      renderDialog(form)
      await screen.findByText(/gemigreerde zaak/)
      await submit("Taak uitvoeren")

      await waitFor(() =>
        expect(submitForm).toHaveBeenCalledExactlyOnceWith({ completed: true })
      )
      expect(submitFormFile).not.toHaveBeenCalled()
    })
  })
})
