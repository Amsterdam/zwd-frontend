import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { queryClient } from "app/api/queryClient"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { AdvisorForm } from "../AdvisorForm"

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const submitForm = vi.fn()
let patchStatus = 200
const fetchMock = vi.fn((_url: string, init: RequestInit) =>
  Promise.resolve(
    init.method === "PATCH"
      ? new Response('{"advisor":3}', { status: patchStatus })
      : new Response('[{"id":3,"name":"Jan"}]')
  )
)
const patches = () =>
  fetchMock.mock.calls.filter(([, init]) => init.method === "PATCH")

const chooseAdvisor = async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter initialEntries={["/zaken/12"]}>
          <Routes>
            <Route
              path="/zaken/:caseId"
              element={
                <AdvisorForm
                  closeModal={() => {}}
                  submitForm={submitForm}
                  form={[
                    {
                      name: "form_add_advisor",
                      label: "Adviseur",
                      required: true
                    } as FormItem
                  ]}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
  await screen.findByRole("option", { name: "Jan" })
  fireEvent.change(screen.getByLabelText("Adviseur"), {
    target: { value: "3" }
  })
  const button = screen.getByRole("button", { name: "Taak afronden" })
  await waitFor(() => expect(button).toBeEnabled())
  fireEvent.click(button)
}

describe("AdvisorForm", () => {
  beforeEach(() => {
    patchStatus = 200
    queryClient.clear()
    fetchMock.mockClear()
    submitForm.mockClear()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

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

  it("does not complete the task when saving the advisor failed", async () => {
    patchStatus = 500
    await chooseAdvisor()

    expect(await screen.findByText("Oeps, iets ging mis!")).toBeVisible()
    expect(submitForm).not.toHaveBeenCalled()
  })
})
