import { Icon } from "@amsterdam/design-system-react"
import { DocumentCheckMarkIcon } from "@amsterdam/design-system-react-icons"
import { ColumnType, TaskReviewGuard } from "app/components"
import TaskButton from "../tasks/TaskButton/TaskButton"
import { formatDate } from "app/utils"

const getColumns = (
  caseId: components["schemas"]["Case"]["id"]
): ColumnType<CustomCaseUserTask>[] => [
  {
    header: "",
    dataIndex: "id",
    width: 60,
    render: (_, task) => (
      <TaskReviewGuard task={task} displayMode="icon">
        <Icon svg={DocumentCheckMarkIcon} size="heading-3" />
      </TaskReviewGuard>
    )
  },
  {
    // Not "Open taken": that is the name of the tab above it.
    header: "Taak",
    dataIndex: "name"
  },
  {
    header: "Slotdatum",
    dataIndex: "due_date",
    width: 200,
    render: (text) => formatDate(text)
  },
  {
    header: "Verwerking taak",
    dataIndex: "id",
    width: 150,
    render: (_, task) => (
      <TaskReviewGuard task={task}>
        {/* The key: see the columns of the communication notes. */}
        <TaskButton key={task.id} task={task} caseId={caseId} />
      </TaskReviewGuard>
    )
  }
]

export default getColumns
