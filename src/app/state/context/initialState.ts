import type { StateType } from "./types"
import { DEFAULT_COLUMNS as CASES_DEFAULT_COLUMNS } from "app/pages/CasesPage/columns"
import { DEFAULT_COLUMNS as HOAS_DEFAULT_COLUMNS } from "app/pages/HoasPage/columns"
import { DEFAULT_COLUMNS as TASKS_DEFAULT_COLUMNS } from "app/pages/TasksPage/columns"

const noop = () => {}

export const initialState: StateType = {
  cases: {
    columnsVisible: CASES_DEFAULT_COLUMNS,
    updateContextCases: noop
  },
  hoas: {
    columnsVisible: HOAS_DEFAULT_COLUMNS,
    updateContextHoas: noop
  },
  tasks: {
    columnsVisible: TASKS_DEFAULT_COLUMNS,
    updateContextTasks: noop
  }
}

export default initialState
