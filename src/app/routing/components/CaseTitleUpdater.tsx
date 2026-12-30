import { useEffect } from "react"
import { useParams } from "react-router-dom"
import { useCase } from "app/api/hooks"
import { env } from "app/config/env"

const CaseTitleUpdater: React.FC = () => {
  const { caseId } = useParams<{ caseId: string }>()
  const { data } = useCase(Number(caseId) || undefined)

  useEffect(() => {
    if (data) {
      document.title = `${data.prefixed_dossier_id} | ZWD`
    } else {
      document.title = `${env.VITE_APP_TITLE}`
    }
  }, [data])

  return null
}

export default CaseTitleUpdater
