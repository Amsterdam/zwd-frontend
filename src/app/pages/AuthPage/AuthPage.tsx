import { Page, Paragraph } from "@amsterdam/design-system-react"
import { AmsterdamCrossSpinner } from "app/components"
import styles from "./AuthPage.module.css"

type WrapperProps = {
  align?: "flex-start"
  children: React.ReactNode
}

const Wrapper: React.FC<WrapperProps> = ({ align, children }) => {
  const alignClass = align === "flex-start" ? styles.alignTop : ""
  return <Page className={`${styles.wrapper} ${alignClass}`}>{children}</Page>
}

export const LoggingInPage: React.FC = () => (
  <AmsterdamCrossSpinner label="Even geduld, u wordt automatisch aangemeld" />
)

export const LoggingInErrorPage: React.FC = () => (
  <Wrapper>
    <Paragraph>Inloggen mislukt.</Paragraph>
    <Paragraph>
      Er ging iets mis. Probeer het opnieuw of ververs de pagina.
    </Paragraph>
  </Wrapper>
)
