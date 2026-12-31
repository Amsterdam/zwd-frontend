import { beforeEach, describe, it, expect, vi } from "vitest"
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router"
import { CaseCreatePage } from "../CaseCreatePage"

const { useHomeownerAssociation, mutate, showToast } = vi.hoisted(() => ({
  useHomeownerAssociation: vi.fn(),
  mutate: vi.fn(),
  showToast: vi.fn()
}))

vi.mock("@/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociation,
  useCaseCreate: () => ({ mutate, isPending: false })
}))

vi.mock("@/components/toasts/useToast", () => ({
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
    mutate.mockReset()
    showToast.mockReset()
    useHomeownerAssociation.mockReturnValue({
      data: {
        id: 7,
        name: "VvE Voorbeeld",
        is_small: false,
        number_of_apartments: 24,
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
    const aside = within(screen.getByRole("complementary"))
    expect(
      aside.getByRole("heading", { level: 2, name: "VvE Voorbeeld" })
    ).toBeVisible()
    expect(aside.getByText("24")).toBeVisible()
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

  const change = (label: string | RegExp, value: string, index = 0) =>
    fireEvent.change(screen.getAllByLabelText(label)[index], {
      target: { value }
    })
  const choose = (name: string) =>
    fireEvent.click(screen.getByRole("radio", { name }))
  const submit = () =>
    fireEvent.click(screen.getByRole("button", { name: "Zaak aanmaken" }))

  it("lists what is wrong, with links to the fields", async () => {
    renderPage()
    submit()

    const heading = await screen.findByRole("heading", {
      name: "Verbeter de fouten voor je verder gaat"
    })
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(
      expect.arrayContaining([
        "Vul de aanvraagdatum in.",
        "Kies waarvoor de aanvraag is."
      ])
    )
    // The focus moves in an effect, after the errors are shown.
    await waitFor(() =>
      expect(heading.closest("[tabindex='-1']")).toHaveFocus()
    )

    fireEvent.click(
      screen.getByRole("link", { name: "Kies waarvoor de aanvraag is." })
    )
    expect(screen.getByRole("radio", { name: "Activatieteam" })).toHaveFocus()
    // Not in the URL: "Annuleren" goes one step back.
    expect(window.location.hash).toBe("")
    expect(mutate).not.toHaveBeenCalled()
  })

  it("sends an advice with its contacts", async () => {
    renderPage("?dummydata=true")
    // Another function, and then one from the list after all.
    change("Functie in VvE", "CUSTOM_ROLE", 0)
    change("Specificeer functie", "Voorzitter")
    change("Functie in VvE", "VvE-lid", 0)
    change("Functie in VvE", "CUSTOM_ROLE", 1)
    change("Specificeer functie", "Penningmeester")
    submit()

    await waitFor(() => expect(mutate).toHaveBeenCalledOnce())
    expect(mutate.mock.calls[0][0]).toEqual({
      request_date: "2025-09-15",
      application_type: "Advies",
      advice_type: "Energieadvies",
      description: "Dit is een toelichting test",
      homeowner_association: 7,
      contacts: [
        {
          fullname: "Chewbacca",
          email: "chewbacca@starwars.org",
          phone: "0612345678",
          role: "VvE-lid"
        },
        {
          fullname: "Han Solo",
          email: "hansolo@starwars.org",
          phone: "0031611112222",
          role: "Penningmeester"
        }
      ]
    })
  })

  it("sends the activation team, keeping the contacts filled in before", async () => {
    renderPage("?dummydata=true")
    choose("Activatieteam")
    expect(
      screen.queryByRole("group", { name: "Eerste contactpersoon" })
    ).toBeNull()
    submit()
    expect(
      await screen.findByRole("link", { name: "Kies een bijeenkomst." })
    ).toBeInTheDocument()

    choose("Ledenvergadering")
    for (const [name, value] of [
      ["Eerste contactpersoon", "Chewbacca"],
      ["Tweede contactpersoon", "Han Solo"]
    ]) {
      const contact = within(screen.getByRole("group", { name }))
      expect(contact.getByLabelText("Naam")).toHaveValue(value)
    }
    choose("Iets anders, namelijk:")
    change("Welk ander onderwerp?", "Borrel")
    change("Wat is de datum van de bijeenkomst?", "2026-01-02")
    submit()

    await waitFor(() => expect(mutate).toHaveBeenCalledOnce())
    expect(mutate.mock.calls[0][0]).toMatchObject({
      application_type: "Activatieteam",
      advice_type: undefined,
      activation_team: {
        type: "Ledenvergadering",
        subject: "Borrel",
        meeting_date: "2026-01-02"
      }
    })
  })

  it("forgets the errors of questions that are gone", async () => {
    renderPage("?dummydata=true")
    choose("Activatieteam")
    submit()
    await screen.findByRole("link", { name: "Kies een bijeenkomst." })
    choose("Advies")

    await waitFor(() =>
      expect(screen.queryByText("Kies een bijeenkomst.")).toBeNull()
    )
    expect(screen.queryByText("Kies een onderwerp.")).toBeNull()
    submit()
    await waitFor(() => expect(mutate).toHaveBeenCalledOnce())
  })
})
