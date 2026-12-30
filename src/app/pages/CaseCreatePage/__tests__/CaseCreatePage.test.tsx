import { beforeEach, describe, it, expect, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { CaseCreatePage } from "../CaseCreatePage"

const { useHomeownerAssociation, mutate, showToast } = vi.hoisted(() => ({
  useHomeownerAssociation: vi.fn(),
  mutate: vi.fn(),
  showToast: vi.fn()
}))

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociation,
  useCaseCreate: () => ({ mutate, isPending: false })
}))

vi.mock("app/components/toasts/useToast", () => ({
  useToast: () => ({ showToast })
}))

const renderPage = (search = "") =>
  render(
    <RouterProvider
      router={createMemoryRouter(
        [{ path: "/vve/:hoaId/zaken/nieuw", element: <CaseCreatePage /> }],
        { initialEntries: [`/vve/7/zaken/nieuw${search}`] }
      )}
    />
  )

describe("CaseCreatePage", () => {
  beforeEach(() => {
    useHomeownerAssociation.mockReturnValue({
      data: {
        id: 7,
        name: "VvE Voorbeeld",
        is_small: false,
        district: "nieuw-west",
        wijk: "kolenkit"
      },
      isLoading: false
    })
  })

  it("shows the HOA, with where it is, beside the form", () => {
    renderPage()

    expect(
      screen.getByRole("heading", { level: 1, name: "Nieuwe zaak aanmaken" })
    ).toBeVisible()
    expect(screen.getByRole("heading", { level: 2, name: "VvE" })).toBeVisible()
    const aside = within(screen.getByRole("complementary"))
    expect(aside.getByText("VvE Voorbeeld")).toBeVisible()
    expect(aside.getByText("Nieuw-west")).toBeVisible()
    expect(aside.getByText("Kolenkit")).toBeVisible()
    expect(screen.getByText("Wat is de aanvraagdatum?")).toBeVisible()
    expect(screen.getByRole("button", { name: "Zaak aanmaken" })).toBeVisible()
  })

  it("fills in an energy advice with ?dummydata=true", () => {
    renderPage("?dummydata=true")

    expect(screen.getByLabelText("Wat is de aanvraagdatum?")).toHaveValue(
      "2025-09-15"
    )
    expect(screen.getByLabelText("Energieadvies")).toBeChecked()
    expect(screen.queryByText("Voer dummy waarden in")).toBeNull()
  })

  it("starts empty without it", () => {
    renderPage()

    expect(screen.getByLabelText("Wat is de aanvraagdatum?")).toHaveValue("")
  })

  it("shows skeletons while the HOA loads", () => {
    useHomeownerAssociation.mockReturnValue({
      data: undefined,
      isLoading: true
    })
    renderPage()

    expect(screen.queryByText("Wat is de aanvraagdatum?")).toBeNull()
    expect(screen.queryByRole("button", { name: "Zaak aanmaken" })).toBeNull()
  })

  it("shows a toast when the case could not be created", async () => {
    mutate.mockImplementation((_data, { onError }) => onError())
    renderPage("?dummydata=true")

    const submit = screen.getByRole("button", { name: "Zaak aanmaken" })
    await waitFor(() => expect(submit).toBeEnabled())
    fireEvent.click(submit)

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith(
        expect.objectContaining({
          severity: "error",
          title: "Zaak niet aangemaakt"
        })
      )
    )
  })

  it("goes to the new case", async () => {
    mutate.mockImplementation((_data, { onSuccess }) => onSuccess({ id: 12 }))
    const router = createMemoryRouter(
      [
        { path: "/vve/:hoaId/zaken/nieuw", element: <CaseCreatePage /> },
        { path: "/zaken/:caseId", element: <p>De zaak</p> }
      ],
      { initialEntries: ["/vve/7/zaken/nieuw?dummydata=true"] }
    )
    render(<RouterProvider router={router} />)

    const submit = screen.getByRole("button", { name: "Zaak aanmaken" })
    await waitFor(() => expect(submit).toBeEnabled())
    fireEvent.click(submit)

    expect(await screen.findByText("De zaak")).toBeVisible()
    expect(router.state.location.pathname).toBe("/zaken/12")
    expect(showToast).toHaveBeenCalledWith({
      severity: "success",
      title: "Zaak aangemaakt"
    })
  })
})
