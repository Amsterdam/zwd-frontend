import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook } from "@testing-library/react"
import { useApiFetch } from "../useApiFetch"

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ user: { access_token: "mock-token" } })
}))

const fetchMock = vi.fn()
const URL = "https://api.test/things/"
const apiFetch = () => renderHook(() => useApiFetch()).result.current

describe("useApiFetch", () => {
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue(new Response("null"))
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("sends the token and returns the JSON body", async () => {
    fetchMock.mockResolvedValue(new Response('{"hello":"world"}'))

    expect(await apiFetch()(URL)).toEqual({ hello: "world" })
    expect(fetchMock).toHaveBeenCalledWith(URL, {
      method: "GET",
      headers: { Authorization: "Bearer mock-token" },
      body: undefined
    })
  })

  it("never sends the token to an external API", async () => {
    await apiFetch()(URL, { authenticated: false })

    expect(fetchMock.mock.calls[0][1].headers).toEqual({})
  })

  it("sends the payload as JSON", async () => {
    await apiFetch()(URL, { method: "POST", data: { name: "foo" } })

    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"name":"foo"}'
    })
  })

  it("leaves the Content-Type of form data to the browser", async () => {
    const formData = new FormData()
    await apiFetch()(URL, { method: "POST", formData })

    expect(fetchMock.mock.calls[0][1]).toMatchObject({ body: formData })
    expect(fetchMock.mock.calls[0][1].headers).toEqual({
      Authorization: "Bearer mock-token"
    })
  })

  it("returns null for an empty response (204)", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    expect(await apiFetch()(URL, { method: "DELETE" })).toBeNull()
  })

  it("throws an ApiError when the API gives an error", async () => {
    fetchMock.mockResolvedValue(
      new Response('{"detail":"Niet gevonden."}', {
        status: 404,
        statusText: "Not Found"
      })
    )

    await expect(apiFetch()(URL)).rejects.toEqual({
      detail: "Niet gevonden.",
      status: 404,
      message: "Not Found",
      url: URL
    })
  })
})
