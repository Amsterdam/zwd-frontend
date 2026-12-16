import { Grid } from "@amsterdam/design-system-react"
import { FaceSadIcon } from "@amsterdam/design-system-react-icons"
import { ErrorPage } from "app/components"

/** For a path that does not exist, or an item (case) that does not exist. */
export const NotFoundPage: React.FC = () => (
  <Grid.Cell span="all">
    <ErrorPage
      icon={FaceSadIcon}
      heading="404 - Oeps! We zijn de weg even kwijt."
    >
      De pagina die je zoekt bestaat niet of is verhuisd. Geen zorgen, we helpen
      je graag weer op weg.
    </ErrorPage>
  </Grid.Cell>
)

export default NotFoundPage
