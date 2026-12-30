import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import {
  CheckboxField,
  DateInputField,
  FileInputField,
  FileInputFieldCSV,
  Form,
  SelectField,
  TextAreaField,
  TextInputField
} from ".."

const FIELDS = [
  ["CheckboxField", CheckboxField],
  ["DateInputField", DateInputField],
  ["FileInputField", FileInputField],
  ["FileInputFieldCSV", FileInputFieldCSV],
  ["SelectField", SelectField],
  ["TextAreaField", TextAreaField],
  ["TextInputField", TextInputField]
] as const

describe("the ids of the fields", () => {
  it.each(FIELDS)(
    "%s belongs to its own label, also twice on a page",
    (_name, Component) => {
      const Field = Component as React.FC<{
        name: string
        label: string
        validation: object
      }>
      render(
        <ToastProvider>
          {["Eerste", "Tweede"].map((label) => (
            <Form key={label} onSubmit={() => {}}>
              <Field
                name="same"
                label={label}
                validation={{ required: true }}
              />
            </Form>
          ))}
        </ToastProvider>
      )

      const [first, second] = document.querySelectorAll('[name="same"]')
      expect(first.id).not.toBe(second.id)
      expect(screen.getByLabelText("Eerste")).toBe(first)
      expect(screen.getByLabelText("Tweede")).toBe(second)
    }
  )
})
