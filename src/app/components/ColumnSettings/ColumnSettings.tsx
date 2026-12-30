import { Button } from "@amsterdam/design-system-react"
import { TableIcon } from "@amsterdam/design-system-react-icons"
import { useDialog } from "app/hooks"
import ColumnSettingsDialog from "./ColumnSettingsDialog/ColumnSettingsDialog"
import type { ColumnSettingsProps } from "./ColumnSettingsDialog/ColumnSettingsDialog"

export const ColumnSettings = (props: ColumnSettingsProps) => {
  const dialogId = "ams-dialog-column-settings"
  const { openDialog, closeDialog } = useDialog(dialogId)

  return (
    <>
      <Button
        id="column-settings-button"
        variant="secondary"
        icon={<TableIcon />}
        iconBefore
        onClick={openDialog}
      >
        Kolomweergave
      </Button>

      <ColumnSettingsDialog
        {...props}
        dialogId={dialogId}
        onClose={closeDialog}
      />
    </>
  )
}
