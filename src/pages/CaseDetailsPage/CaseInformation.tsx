import { DataList, Skeleton } from "@amsterdam/design-system-react"
import {
  DataListColumns,
  SectionHeading,
  TWO_COLUMNS_QUERY
} from "@/components"
import { useMediaQuery } from "@/hooks"
import DownloadPdf from "./DownloadPdf/DownloadPdf"
import createDataDetailsList from "./utils/createDataDetailsList"

type Props = {
  caseItem?: components["schemas"]["Case"]
  loading: boolean
}

const NUM_LOADING_ROWS = 8

const loadingItems = Array.from({ length: NUM_LOADING_ROWS }, (_, index) => (
  <DataList.Item key={index}>
    <DataList.Key>
      <Skeleton>
        <Skeleton.Paragraph lines={1} />
      </Skeleton>
    </DataList.Key>
    <DataList.Value>
      <Skeleton>
        <Skeleton.Paragraph lines={1} />
      </Skeleton>
    </DataList.Value>
  </DataList.Item>
))

/** The facts of a case, in two columns when there is room for them. */
export const CaseInformation: React.FC<Props> = ({ caseItem, loading }) => {
  const hasTwoColumns = useMediaQuery(TWO_COLUMNS_QUERY)

  const items = loading
    ? loadingItems
    : createDataDetailsList(caseItem).map(({ term, details }) => (
        <DataList.Item key={term}>
          <DataList.Key>{term}</DataList.Key>
          <DataList.Value>{details ?? "-"}</DataList.Value>
        </DataList.Item>
      ))
  const half = Math.ceil(items.length / 2)

  return (
    <>
      <SectionHeading
        title="Zaakinformatie"
        action={caseItem && <DownloadPdf caseId={caseItem.id} />}
      />
      <DataListColumns
        items={items}
        sizes={hasTwoColumns ? [half, items.length - half] : [items.length]}
      />
    </>
  )
}

export default CaseInformation
