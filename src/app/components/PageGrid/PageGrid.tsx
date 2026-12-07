import { Grid } from "@amsterdam/design-system-react"

type Props = {
  children: React.ReactNode[]
}

/**
 * TODO step 4: goes when every page renders its own Grid.Cell's. Until then
 * a page that uses it is one white cell, as before.
 */
export const PageGrid: React.FC<Props> = ({ children }) => (
  <Grid.Cell span="all">
    <Grid className="grid-in-cell" gapVertical="none">
      {children.map((child, index) => (
        <Grid.Cell key={index} span="all">
          {child}
        </Grid.Cell>
      ))}
    </Grid>
  </Grid.Cell>
)

export default PageGrid
