import { useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import {
  CopyIcon,
  CheckMarkCircleIcon
} from "@amsterdam/design-system-react-icons"
import styles from "./CopyEmailButton.module.css"

type Props = {
  email: string
  name: string
}

export const CopyEmailButton = ({ email, name }: Props) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(`${name} <${email}>`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <IconButton
      data-testid="copy-email-button"
      label={copied ? "Gekopieerd" : "Kopieer e-mailadres"}
      title={copied ? "Gekopieerd" : "Kopieer e-mailadres"}
      svg={copied ? CheckMarkCircleIcon : CopyIcon}
      onClick={handleCopy}
      className={copied ? `${styles.button} ${styles.copied}` : styles.button}
      size="large"
    />
  )
}

export default CopyEmailButton
