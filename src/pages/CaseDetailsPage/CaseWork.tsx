import { useLocation, useSearchParams } from "react-router"
import { Tabs } from "@amsterdam/design-system-react"
import { SectionHeading } from "@/components"
import Workflows from "./Workflows/Workflows"
import AddSubtask from "./AddSubtask/AddSubtask"
import AddDocument from "./Documents/AddDocument"
import DocumentsTable from "./Documents/DocumentsTable/DocumentsTable"
import WorkflowInstances from "./WorkflowInstances/WorkflowInstances"
import styles from "./CaseDetailsPage.module.css"

type Props = {
  caseId: components["schemas"]["Case"]["id"]
}

// The open tab lives in the URL, so it is still open when you come back.
const TAB_PARAM = "tab"
const DEFAULT_TAB = "taken"

/**
 * What is done on a case: its open tasks, its documents and its processes, as
 * tabs in one block. Beside its heading is the action of the active tab. Only
 * the active tab is rendered, so the documents load when you open their tab.
 */
export const CaseWork: React.FC<Props> = ({ caseId }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { state } = useLocation()

  const tabs = [
    {
      id: "taken",
      label: "Open taken",
      action: <AddSubtask />,
      panel: <Workflows caseId={caseId} />
    },
    {
      id: "documenten",
      label: "Documenten",
      action: <AddDocument />,
      panel: <DocumentsTable />
    },
    {
      id: "processen",
      label: "Processen",
      action: null,
      panel: <WorkflowInstances caseId={caseId} />
    }
  ]

  const activeTab =
    tabs.find(({ id }) => id === searchParams.get(TAB_PARAM)) ??
    tabs.find(({ id }) => id === DEFAULT_TAB)!

  const onTabChange = (tab: string) =>
    setSearchParams(
      (params) => {
        // The first tab is the default: it stays out of the URL.
        if (tab === DEFAULT_TAB) params.delete(TAB_PARAM)
        else params.set(TAB_PARAM, tab)
        return params
      },
      // Another tab is no step in the history, and the breadcrumbs keep where
      // you came from.
      { replace: true, state: state as unknown }
    )

  return (
    <>
      <SectionHeading
        title="Behandeling"
        action={<div className={styles.tabAction}>{activeTab.action}</div>}
      />
      <Tabs
        activeTab={activeTab.id}
        onTabChange={onTabChange}
        className={styles.tabs}
      >
        <Tabs.List>
          {tabs.map(({ id, label }) => (
            <Tabs.Button key={id} aria-controls={id}>
              {label}
            </Tabs.Button>
          ))}
        </Tabs.List>
        {tabs.map(({ id, panel }) => (
          <Tabs.Panel key={id} id={id}>
            {panel}
          </Tabs.Panel>
        ))}
      </Tabs>
    </>
  )
}

export default CaseWork
