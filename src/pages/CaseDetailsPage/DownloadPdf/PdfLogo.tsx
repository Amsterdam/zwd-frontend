import { Path, Svg } from "@react-pdf/renderer"
// The logo of the city for reports. react-pdf can't show an svg file, so its
// paths are drawn, which keeps the logo sharp at any zoom.
import logoSvg from "./assets/gemeente-amsterdam-rapport.svg?raw"

const VIEWBOX = "0 0 469.871 340.19"
/** The report template of the city shows the logo at 35% of its size. */
const SIZE = { width: 469.871 * 0.35, height: 340.19 * 0.35 }

const PATHS = (logoSvg.match(/<path\b[^>]*>/g) ?? []).map((tag) => ({
  d: /\sd="([^"]+)"/.exec(tag)?.[1] ?? "",
  fill: /\sfill="([^"]+)"/.exec(tag)?.[1] ?? "#ec0000"
}))

export const PdfLogo: React.FC = () => (
  <Svg viewBox={VIEWBOX} style={SIZE}>
    {PATHS.map((path, index) => (
      <Path key={index} d={path.d} fill={path.fill} />
    ))}
  </Svg>
)

export default PdfLogo
