import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import AmsterdamCrossSpinner from "../AmsterdamCrossSpinner"

describe("AmsterdamCrossSpinner", () => {
  it("is a status with a default label for screen readers", () => {
    render(<AmsterdamCrossSpinner />)
    expect(
      screen.getByRole("status", { name: "De pagina wordt geladen" })
    ).toBeInTheDocument()
  })

  it("uses the given label", () => {
    render(<AmsterdamCrossSpinner label="Je wordt aangemeld" />)
    expect(
      screen.getByRole("status", { name: "Je wordt aangemeld" })
    ).toBeInTheDocument()
  })

  it("shows three crosses", () => {
    const { container } = render(<AmsterdamCrossSpinner />)
    expect(container.querySelectorAll("svg")).toHaveLength(3)
  })
})
