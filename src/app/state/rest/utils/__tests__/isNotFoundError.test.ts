import { describe, it, expect } from "vitest"
import { AxiosError, AxiosHeaders } from "axios"
import { isNotFoundError } from "../isNotFoundError"

const axiosError = (status: number) =>
  new AxiosError("error", "ERR", undefined, undefined, {
    status,
    statusText: "",
    data: {},
    headers: {},
    config: { headers: new AxiosHeaders() }
  })

describe("isNotFoundError", () => {
  it("is true when one of the errors is a 404", () => {
    expect(isNotFoundError([axiosError(500), axiosError(404)])).toBe(true)
  })

  it("is false for other errors or no errors", () => {
    expect(isNotFoundError([axiosError(500)])).toBe(false)
    expect(isNotFoundError([new Error("network")])).toBe(false)
    expect(isNotFoundError([])).toBe(false)
  })
})
