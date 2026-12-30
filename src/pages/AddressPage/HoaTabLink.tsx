import { type AnchorHTMLAttributes, type Ref } from "react"
import { useHref, useLinkClickHandler, useLocation } from "react-router-dom"

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  ref?: Ref<HTMLAnchorElement>
}

/**
 * The href and click handler of a link to a tab of the HOA page (such as
 * "?tab=woningen"). Another tab is no step in the history, and the state of
 * the page (the breadcrumbs) stays.
 */
export const useHoaTabLink = (href: string) => {
  const { state } = useLocation()
  const handleClick = useLinkClickHandler(href, {
    replace: true,
    state: state as unknown
  })
  return { href: useHref(href), onClick: handleClick }
}

/** The link of a tab of the HOA page, for TabNavigation. */
export const HoaTabLink = ({ href, onClick, ...props }: Props) => {
  const tabLink = useHoaTabLink(href)

  return (
    <a
      {...props}
      href={tabLink.href}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) tabLink.onClick(event)
      }}
    />
  )
}

export default HoaTabLink
