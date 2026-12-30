import { ReactNode } from "react"
import {
  ActionGroup,
  Button,
  Dialog,
  Paragraph
} from "@amsterdam/design-system-react"
import { OpenDialog } from "../OpenDialog/OpenDialog"

type Props = {
  title: string
  children: ReactNode
  confirmText: string
  /** While the action runs: it can not be confirmed again. */
  isPending?: boolean
  onConfirm: () => void
  /** Also called when the dialog is closed with Escape or the close button. */
  onCancel: () => void
}

/**
 * Asks to confirm an action (after zaken-frontend). Open for as long as it is
 * rendered, see OpenDialog.
 */
export const ConfirmDialog: React.FC<Props> = ({
  title,
  children,
  confirmText,
  isPending = false,
  onConfirm,
  onCancel
}) => (
  <OpenDialog
    heading={title}
    onClose={onCancel}
    footer={
      <ActionGroup>
        <Button onClick={onConfirm} disabled={isPending}>
          {confirmText}
        </Button>
        <Button variant="secondary" onClick={Dialog.close}>
          Annuleren
        </Button>
      </ActionGroup>
    }
  >
    <Paragraph className="ams-mb-l">{children}</Paragraph>
  </OpenDialog>
)

export default ConfirmDialog
