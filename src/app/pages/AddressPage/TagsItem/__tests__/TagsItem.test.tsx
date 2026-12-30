import { afterEach, beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { DataList } from "@amsterdam/design-system-react"
import { TagsItem } from "../TagsItem"

const tags = [
  { id: 4, name: "ALV" },
  { id: 2, name: "Cursus" },
  { id: 9, name: "Nieuwsbrief" }
]

const { useHomeownerAssociation, mutate, showToast } = vi.hoisted(() => ({
  useHomeownerAssociation: vi.fn(),
  mutate: vi.fn(),
  showToast: vi.fn()
}))

const succeed = (_data: unknown, options: { onSuccess: () => void }) =>
  options.onSuccess()

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useTags: () => ({ data: tags }),
  useHomeownerAssociation,
  useUpdateHomeownerAssociation: () => ({ mutate, isPending: false })
}))

vi.mock("app/components/toasts/useToast", () => ({
  useToast: () => ({ showToast })
}))

// jsdom has no matchMedia.
let isWide = true
window.matchMedia = (query: string) =>
  ({
    matches: isWide,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {}
  }) as unknown as MediaQueryList

/** jsdom has no layout: gives everything a place with room above and below. */
const mockLayout = () => {
  vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockReturnValue(
    document.body
  )
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 400, 300, 40)
  )
}

const renderItem = (hoaTags?: typeof tags) => {
  useHomeownerAssociation.mockReturnValue({
    data: hoaTags && { id: 7, name: "VvE Voorbeeld", tags: hoaTags }
  })
  render(
    <DataList>
      <TagsItem hoaId={7} />
    </DataList>
  )
}

const getSelect = () => screen.getByLabelText("Welke tags horen bij deze VvE?")
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }))
const choose = (name: string) => {
  fireEvent.keyDown(getSelect(), { key: "ArrowDown" })
  fireEvent.click(screen.getByRole("option", { name }))
}

describe("TagsItem", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  beforeEach(() => {
    isWide = true
    mutate.mockReset()
    showToast.mockReset()
  })

  it("shows the tags as a list", () => {
    renderItem([tags[0], tags[1]])

    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent)
    ).toEqual(["ALV", "Cursus"])
  })

  it("shows a dash without tags", () => {
    renderItem([])

    expect(screen.getByText("-")).toBeVisible()
  })

  it("does not open while the HOA loads", () => {
    renderItem(undefined)
    click("Wijzigen tags")

    expect(screen.queryByText("-")).toBeNull()
    expect(screen.queryByRole("combobox")).toBeNull()
  })

  it("saves the tags of the HOA with the added one", async () => {
    mutate.mockImplementation(succeed)
    renderItem([tags[0]])

    click("Wijzigen tags")
    expect(getSelect()).toHaveFocus()
    choose("Nieuwsbrief")
    click("Opslaan")

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        severity: "success",
        title: "Tags opgeslagen"
      })
    )
    expect(mutate).toHaveBeenCalledWith({ tags: [4, 9] }, expect.anything())
    expect(screen.queryByRole("combobox")).toBeNull()
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Wijzigen tags" })
      ).toHaveFocus()
    )
  })

  it("keeps the menu open to choose more than one tag", () => {
    renderItem([])

    click("Wijzigen tags")
    choose("ALV")
    fireEvent.click(screen.getByRole("option", { name: "Cursus" }))
    click("Opslaan")

    expect(mutate).toHaveBeenCalledWith({ tags: [4, 2] }, expect.anything())
  })

  it.each([
    { wide: true, side: "bottom" },
    { wide: false, side: "top" }
  ])("puts the menu at its $side when wide is $wide", ({ wide, side }) => {
    isWide = wide
    mockLayout()
    renderItem([])

    click("Wijzigen tags")
    fireEvent.keyDown(getSelect(), { key: "ArrowDown" })

    // Upwards, the menu stands on the field (bottom: 100%); downwards, it
    // hangs below it (top: 100%).
    const menu = screen.getByRole("listbox").parentElement!
    expect(getComputedStyle(menu).getPropertyValue(side)).toBe("100%")
  })

  it("removes the last tag", async () => {
    mutate.mockImplementation(succeed)
    renderItem([tags[0]])

    click("Wijzigen tags")
    click("Remove ALV")
    click("Opslaan")

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        severity: "success",
        title: "Tags verwijderd"
      })
    )
    expect(mutate).toHaveBeenCalledWith({ tags: [] }, expect.anything())
  })

  it("keeps the choice without a toast when saving fails", async () => {
    renderItem([])

    click("Wijzigen tags")
    choose("Cursus")
    click("Opslaan")

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Opslaan" })).toBeEnabled()
    )
    expect(mutate).toHaveBeenCalledWith({ tags: [2] }, expect.anything())
    expect(showToast).not.toHaveBeenCalled()
    expect(screen.getByText("Cursus")).toBeVisible()
  })

  it("goes back without saving with 'Annuleren'", () => {
    renderItem([tags[0]])

    click("Wijzigen tags")
    choose("Cursus")
    click("Annuleren")

    expect(mutate).not.toHaveBeenCalled()
    expect(screen.getByText("ALV")).toBeVisible()
  })
})
