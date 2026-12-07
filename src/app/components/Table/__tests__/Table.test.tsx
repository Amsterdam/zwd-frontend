import { describe, it, expect, vi, afterEach } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { Table } from "../Table"

type Row = { id: number; name: string }

const columns = [
  { header: "ID", dataIndex: "id" },
  { header: "Naam", dataIndex: "name" }
]

// jsdom has no layout: the sizes of the scroll container are set by hand.
const setSizes = (
  element: HTMLElement,
  sizes: { scrollLeft: number; scrollWidth: number; clientWidth: number }
) =>
  Object.entries(sizes).forEach(([key, value]) =>
    Object.defineProperty(element, key, { configurable: true, value })
  )

describe("Table", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("shows on which side there are more columns", () => {
    let report = () => {}
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          report = callback
        }
        observe() {}
        disconnect() {}
      }
    )

    render(<Table<Row> columns={columns} data={[{ id: 1, name: "Een" }]} />)
    const scroller = screen.getByRole("group")
    const scroll = scroller.parentElement!

    setSizes(scroller, { scrollLeft: 0, scrollWidth: 1000, clientWidth: 600 })
    act(() => report())
    expect(scroll).toHaveAttribute("data-more-end")
    expect(scroll).not.toHaveAttribute("data-more-start")

    setSizes(scroller, { scrollLeft: 400, scrollWidth: 1000, clientWidth: 600 })
    fireEvent.scroll(scroller)
    expect(scroll).toHaveAttribute("data-more-start")
    expect(scroll).not.toHaveAttribute("data-more-end")
  })

  it("keeps the rows clickable", () => {
    const onClickRow = vi.fn()
    render(
      <Table<Row>
        columns={columns}
        data={[{ id: 1, name: "Een" }]}
        onClickRow={onClickRow}
      />
    )

    fireEvent.click(screen.getByText("Een"))

    expect(onClickRow).toHaveBeenCalledWith(
      { id: 1, name: "Een" },
      0,
      expect.anything()
    )
  })
})
