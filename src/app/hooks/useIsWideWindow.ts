import { useSyncExternalStore } from "react"

// The breakpoint of ADS ($ams-breakpoint-wide), where its Grid has 12 columns.
const WIDE_QUERY = "(min-width: 72.5rem)"

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const getSnapshot = () => window.matchMedia(WIDE_QUERY).matches

/** Whether the window is wide: the "wide" of the spans of a Grid.Cell. */
export const useIsWideWindow = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot)
