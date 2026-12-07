import { Grid } from "@amsterdam/design-system-react"

type Props = {
  children: React.ReactNode[]
}

/**
 * TODO step 4: goes when every page renders its own Grid.Cell's. Until then
 * it sits inside the one cell of the DefaultLayout, without page margins.
 */
export const PageGrid: React.FC<Props> = ({ children }) => (
  <Grid className="grid-in-cell" gapVertical="none">
    {children.map((child, index) => (
      <Grid.Cell key={index} span="all">
        {child}
      </Grid.Cell>
    ))}
  </Grid>
)

export default PageGrid
