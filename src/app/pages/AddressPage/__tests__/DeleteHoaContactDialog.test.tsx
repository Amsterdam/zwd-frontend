import { describe, it, expect, vi } from "vitest"
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within
} from "@testing-library/react"
import { ToastProvider } from "app/components/toasts/ToastProvider"
import { DeleteHoaContactDialog } from "../DeleteHoaContact/DeleteHoaContactDialog/DeleteHoaContactDialog"

const execDelete = vi.fn()

vi.mock("app/state/rest", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useHomeownerAssociationContactDelete: () => [undefined, { execDelete }]
}))

const contact = { id: 3, fullname: "Jan Jansen" } as Parameters<
  typeof DeleteHoaContactDialog
>[0]["contact"]

const confirm = () => {
  render(
    <ToastProvider>
      <DeleteHoaContactDialog dialogId="delete" hoaId={7} contact={contact} />
    </ToastProvider>
  )
  fireEvent.click(
    screen.getByRole("button", { name: "Verwijderen", hidden: true })
  )
}

describe("DeleteHoaContactDialog", () => {
  it("shows a toast when the contact is deleted", async () => {
    // A request that succeeded gives the response.
    execDelete.mockResolvedValue({ status: 204 })
    confirm()

    const toast = await screen.findByRole("status")
    expect(within(toast).getByText("Contactpersoon verwijderd")).toBeVisible()
    expect(within(toast).getByText("Jan Jansen")).toBeVisible()
  })

  it("shows no toast when deleting failed", async () => {
    // On an error the request gives nothing.
    execDelete.mockResolvedValue(undefined)
    confirm()

    await waitFor(() => expect(execDelete).toHaveBeenCalled())
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })
})
