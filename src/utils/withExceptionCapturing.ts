import { SyntheticEvent } from "react"

/**
 * Calls an async event handler and catches what it throws. The error is logged
 * and passed to onError, e.g. to show a toast.
 */
export const withExceptionCapturing =
  <T>(
    handler: (event: SyntheticEvent) => Promise<T>,
    onError?: (error: unknown) => void
  ) =>
  (event: SyntheticEvent) => {
    if (handler) {
      handler(event).catch((error: unknown) => {
        console.error("Unexpected error:", error)
        onError?.(error)
      })
    }
  }

export default withExceptionCapturing
