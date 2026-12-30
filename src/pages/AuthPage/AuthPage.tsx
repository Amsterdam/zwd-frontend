import { Button, Grid, Page } from "@amsterdam/design-system-react"
import {
  LockClosedIcon,
  RefreshIcon
} from "@amsterdam/design-system-react-icons"
import { AmsterdamCrossSpinner } from "@amsterdam/ee-ads-rhf"
import { ErrorPage } from "@/components"
import styles from "./AuthPage.module.css"

export const LoggingInPage: React.FC = () => (
  <AmsterdamCrossSpinner
    label="Even geduld, je wordt automatisch aangemeld"
    className={styles.spinner}
  />
)

/**
 * Outside the router and without the menu (not logged in), but with the same
 * content as the 404 page: a white area with an icon, a heading and a button.
 */
export const LoggingInErrorPage: React.FC = () => (
  <Page>
    <Grid paddingVertical="x-large">
      <Grid.Cell span="all">
        <ErrorPage
          icon={LockClosedIcon}
          heading="Inloggen mislukt"
          action={
            <Button
              icon={RefreshIcon}
              iconBefore
              onClick={() => window.location.reload()}
            >
              Opnieuw proberen
            </Button>
          }
        >
          Er ging iets mis bij het inloggen. Probeer het opnieuw. Lukt het
          daarna nog niet, neem dan contact op met de beheerders.
        </ErrorPage>
      </Grid.Cell>
    </Grid>
  </Page>
)
