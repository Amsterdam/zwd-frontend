import { ActionGroup, Checkbox, Button } from "@amsterdam/design-system-react"
import { OpenDialog } from "../../OpenDialog/OpenDialog"
import type { VisibleColumns } from "@/hooks"

export type ColumnSettingsProps = {
  /** All columns of the overview, also the hidden ones. */
  columns: { header?: React.ReactNode; dataIndex?: string }[]
  /** Always visible: what a row is about. */
  mandatoryColumn: string
  visibleColumns: VisibleColumns
}

type Props = ColumnSettingsProps & {
  onClose: () => void
}

const ACTION_COLUMNS = ["id", "case.id"]

export const ColumnSettingsDialog = ({
  columns,
  mandatoryColumn,
  visibleColumns,
  onClose
}: Props) => {
  const { columnsVisible, isDefault, toggleColumn, resetColumns } =
    visibleColumns

  const isActionColumn = (dataIndex: string) =>
    ACTION_COLUMNS.includes(dataIndex)

  return (
    <OpenDialog
      heading="Kolomweergave aanpassen"
      onClose={onClose}
      footer={
        <ActionGroup>
          <Button variant="primary" onClick={onClose}>
            Sluiten
          </Button>
          <Button
            variant="secondary"
            onClick={resetColumns}
            disabled={isDefault}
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
                onChange={(e) => toggleColumn(dataIndex, e.target.checked)}
              >
                {column.header}
                {isMandatory && " (verplicht)"}
              </Checkbox>
            )
          })}
      </>
    </OpenDialog>
  )
}

export default ColumnSettingsDialog
