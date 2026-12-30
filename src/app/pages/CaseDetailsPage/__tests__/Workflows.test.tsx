import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import Workflows from "../Workflows/Workflows"

const task = (id: number, name: string, due_date: string) => ({
  id,
  name,
  due_date
})

vi.mock("app/api/hooks", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useWorkflows: () => ({
    data: [
      {
        id: 1,
        tasks: [
          task(1, "Upload tussenfactuur", "2026-12-09"),
          task(2, "Upload accordering", "2026-12-07")
        ]
      },
      { id: 2, tasks: [task(3, "Notitie toevoegen", "2026-12-08")] }
    ],
    isLoading: false
  })
}))

// The cells with a guard or a button: not what is tested here.
vi.mock("app/components/TaskReviewGuard/TaskReviewGuard", () => ({
  TaskReviewGuard: () => null,
  default: () => null
}))

describe("Workflows", () => {
  it("shows the tasks of all workflows in one table, the first due date first", () => {
    render(<Workflows caseId={1} />)

    const tables = screen.getAllByRole("table")
    expect(tables).toHaveLength(1)
    const names = within(tables[0])
      .getAllByRole("row")
      .slice(1)
      .map((row) => within(row).getAllByRole("cell")[1].textContent)
    expect(names).toEqual([
      "Upload accordering",
      "Notitie toevoegen",
      "Upload tussenfactuur"
    ])
  })
})
