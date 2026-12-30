import { Badge } from "@amsterdam/design-system-react"
import styles from "./FaseBadge.module.css"

type Props = {
  fase: components["schemas"]["Fase"]
}

/** The fase of a HOA in its own color. Green is the Badge without a color. */
export const FaseBadge: React.FC<Props> = ({ fase: { name, color } }) => (
  <Badge
    className={styles.faseBadge}
    label={name}
    color={color === "green" ? undefined : color}
  />
)

export default FaseBadge
