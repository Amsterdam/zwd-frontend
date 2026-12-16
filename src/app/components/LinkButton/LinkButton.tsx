import { LinkList } from "@amsterdam/design-system-react"
import { useHref, useLinkClickHandler } from "react-router-dom"
import { useLinkState } from "app/routing/linkState"
import styles from "./LinkButton.module.css"

type Props = {
  label: string
  to?: string
  onClick?: () => void
}

export const LinkButton: React.FC<Props> = ({ label, to = "", onClick }) => {
  const href = useHref(to)
  // The current page goes along, for the next page's breadcrumbs.
  const routerClickHandler = useLinkClickHandler(to, { state: useLinkState() })

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onClick?.()
  }

  // If onClick is passed. Link must be used as button.
  const clickHandler = onClick ? handleClick : routerClickHandler

  return (
    <LinkList>
      <LinkList.Link className={styles.link} href={href} onClick={clickHandler}>
        {label}
      </LinkList.Link>
    </LinkList>
  )
}

export default LinkButton
