import { Page, Paragraph } from "@amsterdam/design-system-react"
import { Spinner } from "app/components"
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
  <Wrapper>
    <div style={{ marginBottom: "1.5rem" }}>
      <Spinner size={48} />
    </div>
    <Paragraph>Even geduld, u wordt automatisch aangemeld.</Paragraph>
  </Wrapper>
)

export const LoggingInErrorPage: React.FC = () => (
  <Wrapper>
    <Paragraph>Inloggen mislukt.</Paragraph>
    <Paragraph>
      Er ging iets mis. Probeer het opnieuw of ververs de pagina.
    </Paragraph>
  </Wrapper>
)
