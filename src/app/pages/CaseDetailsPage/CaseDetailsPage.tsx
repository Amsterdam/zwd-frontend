import { useMemo } from "react"
import { useParams } from "react-router-dom"
import {
  FolderIcon,
  DocumentsIcon,
  ConnectedCirclesIcon,
  DocumentCheckMarkIcon
} from "@amsterdam/design-system-react-icons"
import {
  Grid,
  Icon,
  type IconProps,
  Row,
  Tabs
} from "@amsterdam/design-system-react"
import { useCase } from "app/state/rest"
import { isNotFoundError } from "app/state/rest/utils/isNotFoundError"
import { NotFoundPage } from "app/pages/NotFoundPage/NotFoundPage"
import { PageHeading, PageSpinner, DetailsList, PageGrid } from "app/components"
import { useURLState } from "app/hooks"
import Workflows from "./Workflows/Workflows"
import CaseEvents from "./CaseEvents/CaseEvents"
import Documents from "./Documents"
import WorkflowInstances from "./WorkflowInstances/WorkflowInstances"
import AddSubtask from "./AddSubtask/AddSubtask"
import DownloadPdf from "./DownloadPdf/DownloadPdf"
import createDataDetailsList from "./utils/createDataDetailsList"

const TabHeader: React.FC<{ svg: IconProps["svg"]; label: string }> = ({
  svg,
  label
}) => (
  <div style={{ display: "flex", gap: "0.5rem" }}>
    <Icon svg={svg} />
    {label}
  </div>
)

export const CaseDetailsPage: React.FC = () => {
  const { caseId } = useParams()
  const id = Number(caseId)
  const isValidId = Number.isInteger(id) && id > 0
  const [data, { isBusy }, errors] = useCase(isValidId ? id : undefined)
  const [activeTab, setActiveTab] = useURLState("tab", "taken")
  const dataDetailsList = useMemo(() => createDataDetailsList(data), [data])

  if (!isValidId || isNotFoundError(errors)) {
    return <NotFoundPage />
  }

  if (isBusy) {
    return (
      <Grid.Cell span="all">
        <PageSpinner />
      </Grid.Cell>
    )
  }

  return (
    <PageGrid>
      <PageHeading label="Zaakdetails" icon={FolderIcon} />
      <Row align="between" alignVertical="start" wrap>
        <DetailsList data={dataDetailsList} />
        <DownloadPdf caseId={Number(caseId)} />
      </Row>
      <Tabs activeTab={activeTab} onTabChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Button aria-controls="taken">
            <TabHeader svg={DocumentCheckMarkIcon} label="Open taken" />
          </Tabs.Button>
          <Tabs.Button aria-controls="documenten">
            <TabHeader svg={DocumentsIcon} label="Documenten" />
          </Tabs.Button>
          <Tabs.Button aria-controls="processen">
            <TabHeader svg={ConnectedCirclesIcon} label="Processen" />
          </Tabs.Button>
        </Tabs.List>
        <Tabs.Panel id="taken">
          {data?.id && (
            <>
              <AddSubtask />
              <Workflows caseId={data?.id} />
              <CaseEvents caseId={data?.id} />
            </>
          )}
        </Tabs.Panel>
        <Tabs.Panel id="documenten">
          <Documents />
        </Tabs.Panel>
        <Tabs.Panel id="processen">
          {data?.id && <WorkflowInstances caseId={data?.id} />}
        </Tabs.Panel>
      </Tabs>
    </PageGrid>
  )
}

export default CaseDetailsPage
