import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useVisibleColumns } from "../useVisibleColumns"

const KEY = "zwd.testColumns"
const render = (defaults = ["name", "status"]) =>
  renderHook(() => useVisibleColumns(KEY, defaults)).result

describe("useVisibleColumns", () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it("remembers the choice, also after a reload", () => {
    const first = render()
    expect(first.current.columnsVisible).toEqual(["name", "status"])
    expect(first.current.isDefault).toBe(true)

    act(() => first.current.toggleColumn("status", false))
    act(() => first.current.toggleColumn("tags", true))

    expect(first.current.columnsVisible).toEqual(["name", "tags"])
    expect(render().current.columnsVisible).toEqual(["name", "tags"])
    expect(render().current.isDefault).toBe(false)
  })

  it("shows a default column that was added later", () => {
    const before = render()
    act(() => before.current.toggleColumn("status", false))

    expect(render(["name", "status", "new"]).current.columnsVisible).toEqual([
      "name",
      "new"
    ])
  })

  it("is the default again after switching back or a reset", () => {
    const result = render()
    act(() => result.current.toggleColumn("status", false))
    act(() => result.current.toggleColumn("status", true))
    expect(result.current.isDefault).toBe(true)

    act(() => result.current.toggleColumn("tags", true))
    act(() => result.current.resetColumns())
    expect(result.current.isDefault).toBe(true)
    expect(render().current.columnsVisible).toEqual(["name", "status"])
  })

  it.each(["no json", "null", '{"status":"no"}'])(
    "shows the default when the storage has %s",
    (value) => {
      window.localStorage.setItem(KEY, value)

      expect(render().current.columnsVisible).toEqual(["name", "status"])
    }
  )

  it("works without storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied")
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied")
    })
    const result = render()
    act(() => result.current.toggleColumn("status", false))

    expect(result.current.columnsVisible).toEqual(["name"])
  })
})
