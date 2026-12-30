import { ReactNode, useLayoutEffect, useRef } from "react"
import { Dialog } from "@amsterdam/design-system-react"
import styles from "./OpenDialog.module.css"

type Props = {
  heading: string
  children: ReactNode
  footer?: ReactNode
  /** Called when the dialog closes: Escape, the close button, or Dialog.close. */
  onClose: () => void
}

/**
 * An ADS dialog that is open for as long as it is rendered (from
 * zaken-frontend). Render it while its question or form is in play, and stop
 * rendering it in `onClose`. So a page only has the dialog that is open.
 */
export const OpenDialog: React.FC<Props> = ({
  heading,
  children,
  footer,
  onClose
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // A layout effect: its cleanup runs while the dialog is still on the page.
  // Closing it there gives the focus back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  const handleClose = () => {
    // React's StrictMode closes and opens it once: then it is open again.
    if (!dialogRef.current?.open) onClose()
  }

  return (
    <Dialog
      ref={dialogRef}
      className={styles.dialog}
      heading={heading}
      footer={footer}
      onClose={handleClose}
    >
      {children}
    </Dialog>
  )
}

export default OpenDialog
