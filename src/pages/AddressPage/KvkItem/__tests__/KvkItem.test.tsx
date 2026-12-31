import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { DataList } from "@amsterdam/design-system-react"
import { KvkItem } from "../KvkItem"

const { mutate, showToast } = vi.hoisted(() => ({
  mutate: vi.fn(),
  showToast: vi.fn()
}))
let hoa: { id: number; kvk_nummer: string | null } | undefined

const succeed = (_data: unknown, options: { onSuccess: () => void }) =>
  options.onSuccess()

vi.mock("@/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociation: () => ({ data: hoa }),
  useUpdateHomeownerAssociation: () => ({ mutate, isPending: false })
}))

vi.mock("@/components/toasts/useToast", () => ({
  useToast: () => ({ showToast })
}))

const renderItem = (kvkNummer: string | null) => {
  hoa = { id: 7, kvk_nummer: kvkNummer }
  render(
    <DataList>
      <KvkItem hoaId={7} />
    </DataList>
  )
}

const getInput = () =>
  screen.getByLabelText("Wat is het KVK-nummer van deze VvE?")
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }))
const type = (value: string) =>
  fireEvent.change(getInput(), { target: { value } })

describe("KvkItem", () => {
  beforeEach(() => {
    mutate.mockReset()
    showToast.mockReset()
  })

  it("shows the number, or a dash without one", () => {
    renderItem("12345678")
    expect(screen.getByText("12345678")).toBeVisible()

    renderItem(null)
    expect(screen.getByText("-")).toBeVisible()
  })

  it("saves a number with its leading zero, without spaces", async () => {
    mutate.mockImplementation(succeed)
    renderItem("12345678")

    click("Wijzigen KVK-nummer")
    expect(getInput()).toHaveFocus()
    expect(getInput()).toHaveValue("12345678")
    type(" 0123 4567 ")
    click("Opslaan")

    expect(mutate).toHaveBeenCalledWith(
      { kvk_nummer: "01234567" },
      expect.anything()
    )
    expect(showToast).toHaveBeenCalledWith({
      severity: "success",
      title: "KVK-nummer opgeslagen"
    })
    expect(screen.queryByRole("textbox")).toBeNull()
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Wijzigen KVK-nummer" })
      ).toHaveFocus()
    )
  })

  it("removes the number when the input is empty", () => {
    mutate.mockImplementation(succeed)
    renderItem("12345678")

    click("Wijzigen KVK-nummer")
    type("")
    click("Opslaan")

    expect(mutate).toHaveBeenCalledWith({ kvk_nummer: null }, expect.anything())
    expect(showToast).toHaveBeenCalledWith({
      severity: "success",
      title: "KVK-nummer verwijderd"
    })
  })

  it.each(["1234567", "123456789", "1234567a"])(
    "does not save %s, and says why",
    (value) => {
      renderItem(null)

      click("Wijzigen KVK-nummer")
      type(value)
      click("Opslaan")

      expect(mutate).not.toHaveBeenCalled()
      expect(getInput()).toHaveFocus()
      expect(getInput()).toBeInvalid()
      expect(getInput()).toHaveAccessibleDescription(/Vul 8 cijfers in\./)
    }
  )

  it("keeps what was typed without a toast when saving fails", () => {
    renderItem(null)

    click("Wijzigen KVK-nummer")
    type("12345678")
    click("Opslaan")

    expect(mutate).toHaveBeenCalled()
    expect(showToast).not.toHaveBeenCalled()
    expect(getInput()).toHaveValue("12345678")
  })

  it("goes back without saving with 'Annuleren'", () => {
    renderItem("12345678")

    click("Wijzigen KVK-nummer")
    type("1")
    click("Annuleren")

    expect(mutate).not.toHaveBeenCalled()
    expect(screen.getByText("12345678")).toBeVisible()
  })
})
