import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { useURLState } from "../useURLState"

const Page = () => {
  const [tab] = useURLState("tab", "taken")
  return <p>{tab}</p>
}

describe("useURLState", () => {
  it("puts the default value in the URL and keeps the location state", async () => {
    const router = createMemoryRouter(
      [{ path: "/zaken/:id", element: <Page /> }],
      {
        initialEntries: [{ pathname: "/zaken/12", state: { from: "/taken" } }]
      }
    )
    render(<RouterProvider router={router} />)

    expect(await screen.findByText("taken")).toBeInTheDocument()
    expect(router.state.location.search).toBe("?tab=taken")
    expect(router.state.location.state).toEqual({ from: "/taken" })
  })
})
