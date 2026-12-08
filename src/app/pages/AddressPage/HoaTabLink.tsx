import { type AnchorHTMLAttributes, type Ref } from "react"
import { useHref, useLinkClickHandler, useLocation } from "react-router-dom"

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  ref?: Ref<HTMLAnchorElement>
}

/**
 * The link of a tab of the HOA page, for TabNavigation. Another tab is no step
 * in the history, and the state of the page (the breadcrumbs) stays.
 */
export const HoaTabLink = ({ href, onClick, ...props }: Props) => {
  const { state } = useLocation()
  const handleClick = useLinkClickHandler(href, {
    replace: true,
    state: state as unknown
  })

  return (
    <a
      {...props}
      href={useHref(href)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) handleClick(event)
      }}
    />
  )
}

export default HoaTabLink
