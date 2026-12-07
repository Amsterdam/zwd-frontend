import type { MouseEvent } from "react"
import { Outlet, useHref, useLinkClickHandler } from "react-router-dom"
import { useAuth } from "react-oidc-context"
import {
  Grid,
  Menu,
  Page,
  PageHeader,
  SkipLink
} from "@amsterdam/design-system-react"
import { LogOutIcon } from "@amsterdam/design-system-react-icons"
import { env } from "app/config/env"
import { useRedirectFromState } from "app/hooks"
import CaseTitleUpdater from "app/routing/components/CaseTitleUpdater"
import { LogoLink } from "./LogoLink"
import { menuItems, type MenuItem } from "./menuItems"

/** A menu link that navigates client-side, and opens a new tab with ctrl/cmd. */
const MenuLink: React.FC<MenuItem> = ({ label, path, icon }) => {
  const href = useHref(path)
  const handleClick = useLinkClickHandler(path)

  return (
    <Menu.Link href={href} icon={icon} onClick={handleClick}>
      {label}
    </Menu.Link>
  )
}

const MenuLinks: React.FC = () => {
  const auth = useAuth()

  const onSignOut = (event: MouseEvent) => {
    event.preventDefault()
    void auth.signoutRedirect()
  }

  return (
    <>
      {menuItems.map((item) => (
        <MenuLink key={item.path} {...item} />
      ))}
      <Menu.Link href="#" icon={LogOutIcon} onClick={onSignOut}>
        Uitloggen
      </Menu.Link>
    </>
  )
}

/**
 * Page layout with the Amsterdam Design System, like zaken-frontend: the
 * menu on the side in a wide window, behind the menu button in the header
 * otherwise. The pages are rendered in a Grid.
 */
export const DefaultLayout: React.FC = () => {
  useRedirectFromState()

  const environment = env.VITE_DISPLAY_ENV === "true" ? ` ${env.VITE_ENV}` : ""

  return (
    <>
      <CaseTitleUpdater />
      <SkipLink href="#main">Direct naar: inhoud</SkipLink>
      <Page withMenu>
        <PageHeader
          brandName={`${env.VITE_APP_TITLE}${environment}`}
          brandNameShort={`ZWD${environment}`}
          logoLink="/"
          logoLinkComponent={LogoLink}
          noMenuButtonOnWideWindow
          className="ams-page__area--header"
        >
          <Menu>
            <MenuLinks />
          </Menu>
        </PageHeader>

        <Menu className="ams-page__area--menu" inWideWindow>
          <MenuLinks />
        </Menu>

        <main className="ams-page__area--body" id="main">
          <Grid paddingVertical="large" gapVertical="large">
            {/* TODO step 4: the pages render their own Grid.Cell's. Until
                then each page sits in one white cell. */}
            <Grid.Cell span="all">
              <Outlet />
            </Grid.Cell>
          </Grid>
        </main>
      </Page>
    </>
  )
}

export default DefaultLayout
