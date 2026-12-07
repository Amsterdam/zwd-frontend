import { type ReactNode } from "react"
import { Heading, Row } from "@amsterdam/design-system-react"

type Props = {
  title: ReactNode
  /** E.g. a button to add something: on the right, on the same line. */
  action?: ReactNode
}

/**
 * The heading of a block or part of a page (h2), with its action beside it (like the title
 * and actions of a card in zaken-frontend). On a narrow screen the action
 * goes below the heading.
 */
export const SectionHeading: React.FC<Props> = ({ title, action }) => (
  <Row
    align="between"
    alignVertical="center"
    gap="small"
    wrap
    className="ams-mb-m"
  >
    <Heading level={2}>{title}</Heading>
    {action}
  </Row>
)

export default SectionHeading
