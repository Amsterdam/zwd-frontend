import { afterEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useForm } from "react-hook-form"
import { TextInputControl } from "@amsterdam/ee-ads-rhf"
import { ToastProvider } from "@/components/toasts/ToastProvider"
import { Form } from "../Form"

type Values = { description: string }

const TestForm: React.FC<{ onSubmit: (values: Values) => void }> = ({
  onSubmit
}) => {
  const form = useForm<Values>({ defaultValues: { description: "" } })
  return (
    <Form form={form} onSubmit={onSubmit} okText="Opslaan" onCancel={() => {}}>
      <TextInputControl<Values>
        name="description"
        label="Tekst"
        registerOptions={{ required: "Vul een tekst in." }}
      />
    </Form>
  )
}

const renderForm = (onSubmit: (values: Values) => void = vi.fn()) =>
  render(
    <ToastProvider>
      <TestForm onSubmit={onSubmit} />
    </ToastProvider>
  )
const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))
const type = (value: string) =>
  fireEvent.change(screen.getByLabelText("Tekst"), { target: { value } })
const link = () => screen.findByRole("link", { name: "Vul een tekst in." })
const alert = (element: HTMLElement) => element.closest("[tabindex='-1']")

describe("Form", () => {
  afterEach(() => {
    document.head.innerHTML = ""
  })

  it("goes to the errors after every try, but not while you are typing", async () => {
    renderForm()
    submit()
    // The focus moves in an effect, after the errors are shown.
    await waitFor(async () => expect(alert(await link())).toHaveFocus())

    const field = screen.getByLabelText("Tekst")
    field.focus()
    type("a")
    await waitFor(() => expect(screen.queryByRole("link")).toBeNull())
    type("")
    await link()
    expect(field).toHaveFocus()

    submit()
    await waitFor(async () => expect(alert(await link())).toHaveFocus())
  })

  it("links to the field, not to a meta tag with the same name", async () => {
    // As in index.html.
    document.head.innerHTML = '<meta name="description" content="ZWD" />'
    renderForm()
    submit()
    fireEvent.click(await link())

    expect(screen.getByLabelText("Tekst")).toHaveFocus()
  })

  it("says so when sending it fails unexpectedly", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    renderForm(() => {
      throw new Error("Kapot")
    })
    type("a")
    submit()

    expect(await screen.findByText("Er ging iets mis")).toBeVisible()
    log.mockRestore()
  })
})
