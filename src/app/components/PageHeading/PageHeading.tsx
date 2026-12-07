import {
  Column,
  Grid,
  Heading,
  Icon,
  type IconProps,
  Row
} from "@amsterdam/design-system-react"
import { Breadcrumbs } from "./Breadcrumbs"

type Props = {
  /** The title of the page (the h1). */
  label: string
  /** An icon in front of the title, of the title's size. */
  icon?: IconProps["svg"]
}

/**
 * The top of a page: the breadcrumbs and the title in one transparent
 * Grid.Cell, as in zaken-frontend. In cells of their own the gap of the Grid
 * would come between them. Every page starts with one.
 */
export const PageHeading: React.FC<Props> = ({ label, icon }) => (
  <Grid.Cell span="all" appearance="transparent">
    <Column gap="small">
      <Breadcrumbs />
      <Row gap="small" alignVertical="center">
        {icon && <Icon svg={icon} size="heading-1" />}
        <Heading level={1}>{label}</Heading>
      </Row>
    </Column>
  </Grid.Cell>
)

export default PageHeading
