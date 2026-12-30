import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { TableIcon } from "@amsterdam/design-system-react-icons"
import ColumnSettingsDialog from "./ColumnSettingsDialog/ColumnSettingsDialog"
import type { ColumnSettingsProps } from "./ColumnSettingsDialog/ColumnSettingsDialog"

export const ColumnSettings = (props: ColumnSettingsProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        id="column-settings-button"
        variant="secondary"
        icon={<TableIcon />}
        iconBefore
        onClick={() => setIsOpen(true)}
      >
        Kolomweergave
      </Button>

      {isOpen && (
        <ColumnSettingsDialog {...props} onClose={() => setIsOpen(false)} />
      )}
    </>
  )
}
