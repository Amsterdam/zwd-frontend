import type { IconProps } from "@amsterdam/design-system-react"
import {
  BuildingsFillIcon,
  ClipboardFillIcon,
  FolderFillIcon,
  OrganisationChartIcon,
  SearchIcon,
  UploadIcon
} from "@amsterdam/design-system-react-icons"

export type MenuItem = {
  label: string
  path: string
  icon: IconProps["svg"]
}

// ADS asks for the filled variant of an icon in a menu, where one exists.
// The menu is narrow: the labels are short, without "overzicht".
export const menuItems: MenuItem[] = [
  { label: "Zoeken", path: "/zoeken", icon: SearchIcon },
  { label: "Taken", path: "/taken", icon: ClipboardFillIcon },
  { label: "Zaken", path: "/zaken", icon: FolderFillIcon },
  { label: "VvE's", path: "/vve", icon: BuildingsFillIcon },
  { label: "Import", path: "/import", icon: UploadIcon },
  { label: "BPMN", path: "/bpmn", icon: OrganisationChartIcon }
]
