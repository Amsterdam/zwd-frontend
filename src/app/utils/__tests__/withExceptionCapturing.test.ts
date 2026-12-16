import { describe, it, expect, vi } from "vitest"
import type { SyntheticEvent } from "react"
import withExceptionCapturing from "../withExceptionCapturing"

describe("withExceptionCapturing", () => {
  it("passes an error of the handler on to onError", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const error = new Error("boom")
    const onError = vi.fn()

    withExceptionCapturing(
      () => Promise.reject(error),
      onError
    )({} as SyntheticEvent)

    await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(error))
    vi.restoreAllMocks()
  })

  it("does not call onError when the handler succeeds", async () => {
    const onError = vi.fn()

    withExceptionCapturing(
      () => Promise.resolve("ok"),
      onError
    )({} as SyntheticEvent)

    await Promise.resolve()
    expect(onError).not.toHaveBeenCalled()
  })
})
