import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { queryClient } from "app/api/queryClient"
import { showToastOutsideReact } from "app/components/toasts/toastBridge"
import { useBagPdok, useHomeownerAssociationByBagId } from ".."

vi.mock("react-oidc-context", () => ({
  useAuth: () => ({ user: { access_token: "mock-token" } })
}))
vi.mock("app/components/toasts/toastBridge", () => ({
  showToastOutsideReact: vi.fn()
}))

const fetchMock = vi.fn()
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)

describe("the hooks for addresses", () => {
  beforeEach(() => {
    queryClient.clear()
    fetchMock.mockReset()
    vi.mocked(showToastOutsideReact).mockClear()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("searches at PDOK without the token of the user", async () => {
    fetchMock.mockResolvedValue(new Response('{"response":{"docs":[]}}'))
    const { result } = renderHook(() => useBagPdok("Amstel 1"), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const [url, init] = fetchMock.mock.calls[0]
    expect(new URL(url).host).toBe("api.pdok.nl")
    expect(new URL(url).searchParams.get("q")).toBe("Amstel 1")
    expect(init.headers).toEqual({})
  })

  it("asks nothing without a search string or a bagId", () => {
    renderHook(
      () => [useBagPdok(undefined), useHomeownerAssociationByBagId(undefined)],
      { wrapper }
    )

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    { status: 404, toasts: 0 },
    { status: 500, toasts: 1 }
  ])(
    "gives $toasts toasts for a $status on the HOA of an address",
    async ({ status, toasts }) => {
      fetchMock.mockResolvedValue(new Response("{}", { status }))
      const { result } = renderHook(
        () => useHomeownerAssociationByBagId("0363"),
        { wrapper }
      )
      await waitFor(() => expect(result.current.isError).toBe(true))

      expect(showToastOutsideReact).toHaveBeenCalledTimes(toasts)
    }
  )
})
