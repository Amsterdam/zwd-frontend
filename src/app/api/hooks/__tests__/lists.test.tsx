import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { queryClient } from "app/api/queryClient"
import { useBpmnFile, useBpmnModels, useFases, useTags } from ".."

vi.mock("react-oidc-context", () => ({ useAuth: () => ({}) }))

const fetchMock = vi.fn()
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)

describe("the hooks for the option lists", () => {
  beforeEach(() => {
    queryClient.clear()
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => vi.unstubAllGlobals())

  it("gives the fases by position", async () => {
    fetchMock.mockResolvedValue(
      new Response('[{"id":1,"position":2},{"id":2,"position":0}]')
    )
    const { result } = renderHook(() => useFases(), { wrapper })

    await waitFor(() =>
      expect(result.current.data?.map(({ id }) => id)).toEqual([2, 1])
    )
  })

  it("asks nothing when a list is not needed", () => {
    renderHook(
      () => [
        useFases({ enabled: false }),
        useTags({ enabled: false }),
        useBpmnModels(undefined)
      ],
      { wrapper }
    )

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("gives a BPMN file as text", async () => {
    fetchMock.mockResolvedValue(new Response("<?xml version='1.0'?><a/>"))
    const { result } = renderHook(() => useBpmnFile("sluiten", "0.1.0"), {
      wrapper
    })

    await waitFor(() =>
      expect(result.current.data).toBe("<?xml version='1.0'?><a/>")
    )
    expect(fetchMock.mock.calls[0][0]).toMatch(
      /\/bpmn-models\/sluiten\/file\/0\.1\.0\/$/
    )
  })
})
