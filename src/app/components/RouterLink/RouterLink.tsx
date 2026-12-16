import React from "react"
import { Link } from "@amsterdam/design-system-react"
import { useHref, useLinkClickHandler } from "react-router-dom"
import { useLinkState } from "app/routing/linkState"

type RouterLinkProps = {
  to: string
  children: React.ReactNode
}

export const RouterLink: React.FC<RouterLinkProps> = ({ to, children }) => {
  const href = useHref(to)
  // The current page goes along, for the next page's breadcrumbs.
  const handleClick = useLinkClickHandler(to, { state: useLinkState() })

  return (
    <Link href={href} onClick={handleClick}>
      {children}
    </Link>
  )
}

export default RouterLink
