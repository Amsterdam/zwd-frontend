import { useContext, useMemo } from "react"
import {
  ActionGroup,
  Dialog,
  Checkbox,
  Button
} from "@amsterdam/design-system-react"
import { ContextValues } from "app/state/context/ValueProvider"
import type { StateType, Payload } from "app/state/context/types"
import getCasesColumns, {
  DEFAULT_COLUMNS as CASES_DEFAULT_COLUMNS
} from "app/pages/CasesPage/columns"
import getHoasColumns, {
  DEFAULT_COLUMNS as HOAS_DEFAULT_COLUMNS
} from "app/pages/HoasPage/columns"
import getTasksColumns, {
  DEFAULT_COLUMNS as TASKS_DEFAULT_COLUMNS
} from "app/pages/TasksPage/columns"

type Props = {
  contextName: keyof StateType
  dialogId: string
  onClose: () => void
}

type Overview = {
  columns: { header?: React.ReactNode; dataIndex?: string }[]
  defaultColumns: string[]
  /** Always visible: what a row is about. */
  mandatoryColumn: string
}

// A function: the pages import the components and the other way around, so the
// columns may not be there yet when this file loads.
const getOverviews = (): Record<keyof StateType, Overview> => ({
  cases: {
    columns: getCasesColumns(),
    defaultColumns: CASES_DEFAULT_COLUMNS,
    mandatoryColumn: "prefixed_dossier_id"
  },
  hoas: {
    columns: getHoasColumns(),
    defaultColumns: HOAS_DEFAULT_COLUMNS,
    mandatoryColumn: "name"
  },
  tasks: {
    columns: getTasksColumns(),
    defaultColumns: TASKS_DEFAULT_COLUMNS,
    mandatoryColumn: "case.prefixed_dossier_id"
  }
})

const ACTION_COLUMNS = ["id", "case.id"]

export const ColumnSettingsDialog = ({
  dialogId,
  contextName,
  onClose
}: Props) => {
  const context = useContext(ContextValues)
  const { columnsVisible } = context[contextName]
  const { columns, defaultColumns, mandatoryColumn } =
    getOverviews()[contextName]

  const updateContext = (payload: Payload) => {
    switch (contextName) {
      case "cases":
        return context.cases.updateContextCases(payload)
      case "hoas":
        return context.hoas.updateContextHoas(payload)
      case "tasks":
        return context.tasks.updateContextTasks(payload)
    }
  }

  const handleColumnToggle = (dataIndex: string, checked: boolean) => {
    const newColumnsVisible = checked
      ? [...columnsVisible, dataIndex]
      : columnsVisible.filter((col) => col !== dataIndex)

    updateContext({
      columnsVisible: newColumnsVisible
    })
  }

  const handleResetToDefaults = () =>
    void updateContext({ columnsVisible: defaultColumns })

  const isActionColumn = (dataIndex: string) =>
    ACTION_COLUMNS.includes(dataIndex)
  const isDefaultColumns = useMemo(
    () =>
      columnsVisible.every((column) => defaultColumns.includes(column)) &&
      columnsVisible.length === defaultColumns.length,
    [columnsVisible, defaultColumns]
  )

  return (
    <Dialog
      heading="Kolomweergave aanpassen"
      id={dialogId}
      footer={
        <ActionGroup>
          <Button variant="primary" onClick={onClose}>
            Sluiten
          </Button>
          <Button
            variant="secondary"
            onClick={handleResetToDefaults}
            disabled={isDefaultColumns}
          >
            Standaardinstellingen
          </Button>
        </ActionGroup>
      }
    >
      <>
        {columns
          .filter((column) => !isActionColumn(column.dataIndex || ""))
          .map((column) => {
            const dataIndex = column.dataIndex
            const isMandatory = dataIndex === mandatoryColumn
            const isChecked = columnsVisible.includes(dataIndex || "")

            if (!dataIndex) {
              return null
            }

            return (
              <Checkbox
                id={`column-${dataIndex}`}
                key={dataIndex}
                checked={isChecked}
                disabled={isMandatory}
                onChange={(e) =>
                  handleColumnToggle(dataIndex || "", e.target.checked)
                }
              >
                {column.header}
                {isMandatory && " (verplicht)"}
              </Checkbox>
            )
          })}
      </>
    </Dialog>
  )
}

export default ColumnSettingsDialog
