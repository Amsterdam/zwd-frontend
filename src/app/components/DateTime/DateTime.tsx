import { formatDate, formatTime } from "app/utils"
import styles from "./DateTime.module.css"

type Props = {
  text: string
  includeTime?: boolean
}

export const DateTime = ({ text, includeTime = false }: Props) => (
  <span className={styles.dateTime}>
    <span className={styles.part}>{formatDate(text)}</span>
    {includeTime && <span className={styles.part}>{formatTime(text)}</span>}
  </span>
)

export default DateTime
