/** The variables of a completed task, for the workflow. */
export type TaskVariables = Record<string, unknown>

export type CloseCaseData = Pick<
  components["schemas"]["CaseClose"],
  "reason" | "description"
>

/** What the form of every kind of task gets. */
export type TaskFormProps = {
  heading: string
  onClose: () => void
  isPending: boolean
}
