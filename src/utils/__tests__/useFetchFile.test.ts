import { afterEach, describe, expect, it, vi } from "vitest"
import { renderHook } from "@testing-library/react"
import { useFetchFile } from "../files"

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ user: { access_token: "mock-token" } })
}))

const URL = "https://api.test/download/1/"
const fetchFile = () => renderHook(() => useFetchFile(URL)).result.current

describe("useFetchFile", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("gives the file unchanged, asked for with the token", async () => {
    // Bytes that are no valid text: they would change when read as text.
    const bytes = new Uint8Array([0x25, 0xff, 0x00, 0xfe])
    const fetchMock = vi.fn().mockResolvedValue(new Response(bytes))
    vi.stubGlobal("fetch", fetchMock)

    const file = await fetchFile()()

    expect(new Uint8Array(await new Response(file).arrayBuffer())).toEqual(
      bytes
    )
    expect(fetchMock).toHaveBeenCalledWith(URL, {
      headers: { Authorization: "Bearer mock-token" }
    })
  })

  it("throws on an error, so that is not saved as the file", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 404 }))
    )

    await expect(fetchFile()()).rejects.toThrow("404")
  })
})
