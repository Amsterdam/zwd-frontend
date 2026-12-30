import { JSX, useMemo, useState } from "react"
import { IconButton } from "@amsterdam/design-system-react"
import { useFetchFile } from "app/utils/files"
import { makeApiUrl } from "app/api/utils/makeApiUrl"
import { Spinner } from "app/components"
import { useToast } from "app/components/toasts/useToast"
import styles from "./DocumentActionButton.module.css"

type Props = {
  record: components["schemas"]["CaseDocument"]
  icon: (props: React.SVGProps<SVGSVGElement>) => JSX.Element
  label: string
  /** The title of the message when it failed. */
  errorTitle: string
  onFile: (file: Blob) => void
}

const DocumentActionButton: React.FC<Props> = ({
  record,
  icon,
  label,
  errorTitle,
  onFile
}) => {
  const fileUrl = useMemo(
    () => makeApiUrl("cases", record.case, "documents", "download", record.id),
    [record.case, record.id]
  )
  const fetchFile = useFetchFile(fileUrl)
  const [loading, setLoading] = useState(false)
  const { showToast } = useToast()

  const handleClick = async () => {
    setLoading(true)
    try {
      const file = await fetchFile()
      onFile(file)
    } catch (error) {
      console.error("Error fetching document:", error)
      showToast({
        severity: "error",
        title: errorTitle,
        description: (
          <>
            Er ging iets mis bij het ophalen van <strong>{record.name}</strong>.
            Probeer het opnieuw.
          </>
        )
      })
    } finally {
      setLoading(false)
    }
  }

  return loading ? (
    <div className={styles.loading}>
      <Spinner color="#004699" size={18} />
    </div>
  ) : (
    <IconButton
      label={label}
      title={label}
      svg={icon}
      onClick={handleClick}
      size="large"
    />
  )
}

export default DocumentActionButton
