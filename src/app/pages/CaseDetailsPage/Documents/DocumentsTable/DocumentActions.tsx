import { Row } from "@amsterdam/design-system-react"
import { DownloadIcon, EyeOpenIcon } from "@amsterdam/design-system-react-icons"
import { viewFile, downloadFile, canViewInline } from "app/utils/files"
import UpdateDocument from "../UpdateDocument/UpdateDocument"
import DeleteDocument from "../DeleteDocument/DeleteDocument"
import DocumentActionButton from "./DocumentActionButton"

type Props = {
  record: components["schemas"]["CaseDocument"]
}

const DocumentsActions: React.FC<Props> = ({ record }) => (
  // To the right, so without "Bekijk document" the others stay in line.
  <Row gap="small" align="end">
    {canViewInline(record.document) && (
      <DocumentActionButton
        record={record}
        icon={EyeOpenIcon}
        label="Bekijk document"
        onFile={viewFile}
      />
    )}
    <UpdateDocument record={record} />
    <DocumentActionButton
      record={record}
      icon={DownloadIcon}
      label="Download document"
      onFile={(file) => downloadFile(file, record.name)}
    />
    <DeleteDocument record={record} />
  </Row>
)

export default DocumentsActions
