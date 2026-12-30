import { Skeleton } from "@amsterdam/design-system-react"
import { useBpmnFile } from "app/api/hooks"
import BpmnDiagramViewer from "./BpmnDiagramViewer/BpmnDiagramViewer"
import styles from "./BpmnDiagramViewer/BpmnDiagramViewer.module.css"

type Props = {
  model: string
  version: string
  currentTaskSpecs?: string[]
}

export const BpmnDiagram: React.FC<Props> = ({
  model,
  version,
  currentTaskSpecs
}) => {
  const { data: xml, isLoading } = useBpmnFile(model, version)

  if (isLoading) {
    // As large as the diagram, so nothing moves once it is there.
    return (
      <Skeleton>
        <Skeleton.Image className={styles.container} />
      </Skeleton>
    )
  } else if (xml) {
    return <BpmnDiagramViewer xml={xml} currentTaskSpecs={currentTaskSpecs} />
  }
  return null
}

export default BpmnDiagram
