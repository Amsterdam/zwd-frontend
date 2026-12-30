import type { AnchorHTMLAttributes, Ref } from "react"
import { Link } from "react-router-dom"

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  ref?: Ref<HTMLAnchorElement>
}

/**
 * Lets ADS components that render a link with `href` (the logo link of the
 * PageHeader) navigate client-side with React Router.
 */
export const LogoLink: React.FC<Props> = ({ href, ...props }) => (
  <Link to={href} {...props} />
)

export default LogoLink
