import { useLocation, useNavigate } from "react-router-dom"
import { handleNavigationClick } from "app/utils/navigation"
import { linkStateFrom } from "app/routing/linkState"

/**
 * Custom hook that provides navigation with modifier key support
 *
 * @returns A function that handles navigation:
 * - Regular click: navigates in same tab using router. The current page goes
 *   along as `from`, so the next page's breadcrumbs can lead back to it.
 * - Cmd/Ctrl + click: opens in new tab
 *
 * @example
 * const navigateWithModifier = useNavigateWithModifier()
 *
 * <div onClick={(e) => navigateWithModifier(e, '/cases/123')}>
 *   Click me
 * </div>
 */
export const useNavigateWithModifier = () => {
  const navigate = useNavigate()
  const location = useLocation()

  return (e: React.MouseEvent, url: string) => {
    handleNavigationClick(e, url, (path) => {
      void navigate(path, { state: linkStateFrom(location) })
    })
  }
}
