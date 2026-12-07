import { DataList, Skeleton } from "@amsterdam/design-system-react"
import { SectionHeading } from "app/components"
import DownloadPdf from "./DownloadPdf/DownloadPdf"
import createDataDetailsList from "./utils/createDataDetailsList"
import styles from "./CaseDetailsPage.module.css"

type Props = {
  caseItem?: components["schemas"]["Case"]
  loading: boolean
}

type Item = { term: string; details?: React.ReactNode }

const NUM_LOADING_ROWS = 4

const List: React.FC<{ items: Item[]; loading: boolean }> = ({
  items,
  loading
}) => (
  <DataList>
    {loading
      ? Array.from({ length: NUM_LOADING_ROWS }, (_, index) => (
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
      : items.map(({ term, details }) => (
          <DataList.Item key={term}>
            <DataList.Key>{term}</DataList.Key>
            <DataList.Value>{details ?? "-"}</DataList.Value>
          </DataList.Item>
        ))}
  </DataList>
)

/** The facts of a case, in two columns (as in zaken-frontend). */
export const CaseInformation: React.FC<Props> = ({ caseItem, loading }) => {
  const items: Item[] = loading ? [] : createDataDetailsList(caseItem)
  const half = Math.ceil(items.length / 2)

  return (
    <>
      <SectionHeading
        title="Zaakinformatie"
        action={caseItem && <DownloadPdf caseId={caseItem.id} />}
      />
      <div className={styles.columns}>
        <List items={items.slice(0, half)} loading={loading} />
        <List items={items.slice(half)} loading={loading} />
      </div>
    </>
  )
}

export default CaseInformation
