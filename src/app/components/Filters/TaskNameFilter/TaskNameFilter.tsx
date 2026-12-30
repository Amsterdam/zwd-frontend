import React, { useEffect } from "react"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import { useTaskNames } from "app/api/hooks"
import styles from "../filters.module.css"

type Props = {
  onChangeFilter: (value: string) => void
  value: string
}

export const TaskNameFilter: React.FC<Props> = ({
  onChangeFilter,
  value: taskName
}) => {
  const { data: taskNames } = useTaskNames()

  // If the currently selected taskName is no longer available in options after updating a task
  // and invalidating the cache, reset it to "Alle taken" to avoid a stale, non-existent filter value.
  useEffect(() => {
    if (taskName && Array.isArray(taskNames) && !taskNames.includes(taskName)) {
      onChangeFilter("")
    }
  }, [taskName, taskNames, onChangeFilter])

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilter(e.currentTarget.value)
  }

  return (
    <Field className={`${styles.field} ${styles.taskName}`}>
      <Label htmlFor="taskName">Open taak</Label>
      <Select
        id="taskName"
        className={styles.select}
        onChange={onChange}
        value={taskName}
      >
        <Select.Option key="" value="">
          Alle taken
        </Select.Option>
        {taskNames?.map((name: string) => (
          <Select.Option key={name} value={`${name}`}>
            {name}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}

export default TaskNameFilter
