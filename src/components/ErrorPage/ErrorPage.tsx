import type { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import {
  Button,
  Column,
  Heading,
  Icon,
  type IconProps,
  Paragraph
} from "@amsterdam/design-system-react"
import { HouseIcon } from "@amsterdam/design-system-react-icons"
import styles from "./ErrorPage.module.css"

type Props = {
  icon: IconProps["svg"]
  heading: string
  children: ReactNode
  /** The button below the text. By default: back to the start page. */
  action?: ReactNode
}

// Its own component: useNavigate only works inside the router, and the error
// page for logging in is outside it.
const HomeButton: React.FC = () => {
  const navigate = useNavigate()
  return (
    <Button icon={HouseIcon} iconBefore onClick={() => void navigate("/")}>
      Terug naar de startpagina
    </Button>
  )
}

/**
 * The content of a page for an error (404), with a button back to the start
 * page. Rendered inside the DefaultLayout, so the menu stays (from
 * zaken-frontend).
 */
export const ErrorPage: React.FC<Props> = ({
  icon,
  heading,
  children,
  action = <HomeButton />
}) => (
  <Column gap="large" className={styles.content}>
    <Icon svg={icon} className={styles.icon} />
    <Heading level={1}>{heading}</Heading>
    <Paragraph>{children}</Paragraph>
    {action}
  </Column>
)

export default ErrorPage
