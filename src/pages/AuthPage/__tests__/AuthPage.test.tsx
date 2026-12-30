import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { LoggingInPage, LoggingInErrorPage } from "../AuthPage"

describe("LoggingInPage", () => {
  it("tells screen readers what is happening", () => {
    render(<LoggingInPage />)

    expect(
      screen.getByRole("status", {
        name: "Even geduld, je wordt automatisch aangemeld"
      })
    ).toBeInTheDocument()
  })
})

describe("LoggingInErrorPage", () => {
  // Outside the router: it must not need one.
  it("explains the error and reloads to try again", () => {
    const reload = vi.fn()
    vi.stubGlobal("location", { ...window.location, reload })

    render(<LoggingInErrorPage />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Inloggen mislukt" })
    ).toBeVisible()
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }))
    expect(reload).toHaveBeenCalled()

    vi.unstubAllGlobals()
  })
})
