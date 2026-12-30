import type { TaskVariables } from "./types"

/** What is filled in, as the workflow expects it; empty fields are left out. */
const formatGenericData = (form: FormItem[], data: Record<string, string>) =>
  form.reduce<TaskVariables>((acc, { name }) => {
    const value = data[name]
    if (value) acc[name] = { value }
    return acc
  }, {})

export default formatGenericData
