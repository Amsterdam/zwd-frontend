import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"
import App from "../App"

const oidc = vi.hoisted(() => ({
  auth: {} as Record<string, unknown>,
  hasAuthParams: false,
  signinRedirect: vi.fn(() => Promise.resolve())
}))

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ ...oidc.auth, signinRedirect: oidc.signinRedirect }),
  hasAuthParams: () => oidc.hasAuthParams
}))

// The app itself is not what is tested here.
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  RouterProvider: () => <div>app</div>
}))
vi.mock("app/routing/router", () => ({ default: {} }))

const loggingIn = () =>
  screen.queryByRole("status", {
    name: "Even geduld, je wordt automatisch aangemeld"
  })
const loginError = () =>
  screen.queryByRole("heading", { name: "Inloggen mislukt" })

describe("App", () => {
  beforeEach(() => {
    oidc.hasAuthParams = false
    oidc.signinRedirect.mockClear()
  })

  it("goes to the login page without showing the error first", () => {
    oidc.auth = { isLoading: false, isAuthenticated: false }
    render(<App />)

    expect(oidc.signinRedirect).toHaveBeenCalledTimes(1)
    expect(loginError()).toBeNull()
    expect(loggingIn()).toBeInTheDocument()
  })

  it("shows the error when logging in failed", () => {
    oidc.hasAuthParams = true
    oidc.auth = {
      isLoading: false,
      isAuthenticated: false,
      error: new Error("invalid_grant")
    }
    render(<App />)

    expect(loginError()).toBeVisible()
    expect(oidc.signinRedirect).not.toHaveBeenCalled()
  })

  it("shows the app once logged in", () => {
    oidc.auth = { isLoading: false, isAuthenticated: true }
    render(<App />)

    expect(screen.getByText("app")).toBeInTheDocument()
  })
})
