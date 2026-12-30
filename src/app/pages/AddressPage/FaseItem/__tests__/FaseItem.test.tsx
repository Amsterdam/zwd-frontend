import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { DataList } from "@amsterdam/design-system-react"
import { FaseItem } from "../FaseItem"
import { sortFases } from "app/api/hooks/fases"

const fases = [
  { id: 13, name: "Fase 2: Advies", position: 2, color: "azure" },
  { id: 11, name: "Fase 0: Geen contact", position: 0, color: "red" },
  { id: 15, name: "Fase 5: Afgerond", position: 5, color: "purple" },
  { id: 12, name: "Fase 1: Verkenning", position: 1, color: "green" }
] as const

const { useHomeownerAssociation, mutate, showToast } = vi.hoisted(() => ({
  useHomeownerAssociation: vi.fn(),
  mutate: vi.fn(),
  showToast: vi.fn()
}))

const succeed = (_data: unknown, options: { onSuccess: () => void }) =>
  options.onSuccess()

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useFases: () => ({ data: sortFases([...fases]) }),
  useHomeownerAssociation,
  useUpdateHomeownerAssociation: () => ({ mutate, isPending: false })
}))

vi.mock("app/components/toasts/useToast", () => ({
  useToast: () => ({ showToast })
}))

const renderItem = (
  fase: (typeof fases)[number] | null,
  change: object = { fase_changed_at: null, fase_changed_by: null }
) => {
  useHomeownerAssociation.mockReturnValue({
    data: { id: 7, name: "VvE Voorbeeld", fase, ...change }
  })
  render(
    <DataList>
      <FaseItem hoaId={7} />
    </DataList>
  )
}

const getSelect = () => screen.getByLabelText("In welke fase zit deze VvE?")

describe("FaseItem", () => {
  beforeEach(() => {
    mutate.mockReset()
    showToast.mockReset()
  })

  it("shows the fase of the HOA", () => {
    renderItem(fases[0])

    expect(screen.getByText("Fase")).toBeVisible()
    expect(screen.getByText("Fase 2: Advies")).toBeVisible()
    expect(screen.getByRole("button", { name: "Wijzigen fase" })).toBeVisible()
  })

  it("shows a dash without a fase", () => {
    renderItem(null)

    expect(screen.getByText("-")).toBeVisible()
  })

  it("gives the fase its color, with green as the badge without a color", () => {
    renderItem(fases[0])
    expect(screen.getByText("Fase 2: Advies")).toHaveClass("ams-badge--azure")

    renderItem(fases[3])
    expect(screen.getByText("Fase 1: Verkenning").className).not.toContain(
      "ams-badge--"
    )
  })

  it("shows when the fase was changed, and by whom", () => {
    renderItem(fases[0], {
      fase_changed_at: "2026-12-17T13:55:00+01:00",
      fase_changed_by: {
        first_name: "Jan",
        last_name: "Berg, van den",
        email: "jan@example.com"
      }
    })

    expect(screen.getByText(/Gewijzigd op/)).toHaveTextContent(
      /^Gewijzigd op 17-12-2026 door Jan$/
    )
  })

  it("shows the email address of a user without a first name", () => {
    renderItem(null, {
      fase_changed_at: "2026-12-17T13:55:00+01:00",
      fase_changed_by: { first_name: "", last_name: "", email: "x@example.com" }
    })

    expect(screen.getByText(/Gewijzigd op/)).toHaveTextContent(
      /^Gewijzigd op 17-12-2026 door x@example.com$/
    )
  })

  it("shows only the date when nobody is known", () => {
    renderItem(fases[0], {
      fase_changed_at: "2026-12-17T13:55:00+01:00",
      fase_changed_by: null
    })

    expect(screen.getByText(/Gewijzigd op/)).toHaveTextContent(
      /^Gewijzigd op 17-12-2026$/
    )
  })

  it("shows no date for a fase without a known change", () => {
    renderItem(fases[0])

    expect(screen.queryByText(/Gewijzigd op/)).toBeNull()
  })

  it("does not open while the HOA loads", () => {
    useHomeownerAssociation.mockReturnValue({ data: undefined })
    render(
      <DataList>
        <FaseItem hoaId={7} />
      </DataList>
    )
    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))

    expect(screen.queryByText("-")).toBeNull()
    expect(screen.queryByRole("combobox")).toBeNull()
  })

  it("offers the fases in their order, and none, in the list itself", () => {
    renderItem(fases[0])

    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))

    expect(getSelect()).toHaveFocus()
    expect(getSelect()).toHaveValue("13")
    expect(
      Array.from(getSelect().querySelectorAll("option"), (o) => o.textContent)
    ).toEqual([
      "Geen fase",
      "Fase 0: Geen contact",
      "Fase 1: Verkenning",
      "Fase 2: Advies",
      "Fase 5: Afgerond"
    ])
  })

  it("saves the chosen fase and goes back to the value", async () => {
    mutate.mockImplementation(succeed)
    renderItem(fases[0])

    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))
    fireEvent.change(getSelect(), { target: { value: "15" } })
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        severity: "success",
        title: "Fase opgeslagen"
      })
    )
    expect(mutate).toHaveBeenCalledWith({ fase: 15 }, expect.anything())
    expect(screen.queryByRole("combobox")).toBeNull()
    // The focus moves in an effect, after the response.
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Wijzigen fase" })
      ).toHaveFocus()
    )
  })

  it("removes the fase with 'Geen fase'", async () => {
    mutate.mockImplementation(succeed)
    renderItem(fases[0])

    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))
    fireEvent.change(getSelect(), { target: { value: "" } })
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        severity: "success",
        title: "Fase verwijderd"
      })
    )
    expect(mutate).toHaveBeenCalledWith({ fase: null }, expect.anything())
  })

  it("keeps the select without a toast when saving fails", async () => {
    renderItem(null)

    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }))

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Opslaan" })).toBeEnabled()
    )
    expect(mutate).toHaveBeenCalled()
    expect(showToast).not.toHaveBeenCalled()
    expect(getSelect()).toBeVisible()
  })

  it("goes back without saving with 'Annuleren'", () => {
    renderItem(fases[0])

    fireEvent.click(screen.getByRole("button", { name: "Wijzigen fase" }))
    fireEvent.change(getSelect(), { target: { value: "15" } })
    fireEvent.click(screen.getByRole("button", { name: "Annuleren" }))

    expect(mutate).not.toHaveBeenCalled()
    expect(screen.getByText("Fase 2: Advies")).toBeVisible()
    expect(screen.getByRole("button", { name: "Wijzigen fase" })).toHaveFocus()
  })
})
