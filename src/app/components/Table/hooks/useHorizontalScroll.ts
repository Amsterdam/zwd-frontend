import { type RefObject, useEffect, useState } from "react"

export type HorizontalScroll = {
  /** Scrolled to the right: there are columns on the left. */
  hasMoreStart: boolean
  /** There are columns on the right. */
  hasMoreEnd: boolean
}

const NONE: HorizontalScroll = { hasMoreStart: false, hasMoreEnd: false }

/**
 * Whether the table scrolls sideways, and to which side there is more. The
 * scroll container is the div the ADS Table renders around the table.
 */
export const useHorizontalScroll = (
  ref: RefObject<HTMLElement | null>
): HorizontalScroll => {
  const [scroll, setScroll] = useState(NONE)

  useEffect(() => {
    const scroller = ref.current?.querySelector<HTMLElement>(".ams-table")
    if (!scroller || typeof ResizeObserver === "undefined") return

    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = scroller
      // Rounding: a fraction of a pixel is no column.
      const next = {
        hasMoreStart: scrollLeft > 1,
        hasMoreEnd: scrollLeft < scrollWidth - clientWidth - 1
      }
      setScroll((previous) =>
        previous.hasMoreStart === next.hasMoreStart &&
        previous.hasMoreEnd === next.hasMoreEnd
          ? previous
          : next
      )
    }

    // Also when the window, or the table (other columns, other rows),
    // changes size. An observer reports once at the start as well.
    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
    scroller.addEventListener("scroll", update, { passive: true })

    return () => {
      observer.disconnect()
      scroller.removeEventListener("scroll", update)
    }
  }, [ref])

  return scroll
}

export default useHorizontalScroll
