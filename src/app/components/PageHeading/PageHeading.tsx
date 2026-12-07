import {
  Column,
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
 * The top of a page: the breadcrumbs and the title (from zaken-frontend).
 * Every page starts with one.
 *
 * TODO step 4: becomes its own transparent Grid.Cell once the pages render
 * their own cells.
 */
export const PageHeading: React.FC<Props> = ({ label, icon }) => (
  <Column gap="small">
    <Breadcrumbs />
    <Row gap="small" alignVertical="center">
      {icon && <Icon svg={icon} size="heading-1" />}
      <Heading level={1}>{label}</Heading>
    </Row>
  </Column>
)

export default PageHeading
