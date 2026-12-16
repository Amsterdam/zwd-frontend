import {
  Dialog,
  ActionGroup,
  Button,
  Paragraph
} from "@amsterdam/design-system-react"
import { ReactNode } from "react"

type Props = {
  id: string
  title?: string
  content?: ReactNode
  onOk: () => void
  onOkText?: string
}

export const ConfirmationDialog: React.FC<Props> = ({
  id,
  title,
  content,
  onOk,
  onOkText
}) => (
  <Dialog
    id={id}
    footer={
      <ActionGroup>
        <Button form="ams-dialog-asking-to-confirm-form" onClick={onOk}>
          {onOkText ?? "Doorgaan"}
        </Button>
        <Button onClick={Dialog.close} variant="secondary">
          Annuleren
        </Button>
      </ActionGroup>
    }
    heading={title ?? "Weet je het zeker?"}
  >
    <Paragraph>
      {content ?? "Weet je zeker dat je door wilt gaan met deze actie?"}
    </Paragraph>
  </Dialog>
)

export default ConfirmationDialog
