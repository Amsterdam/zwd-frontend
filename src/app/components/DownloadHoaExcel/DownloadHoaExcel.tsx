import { useState } from "react"
import { Button } from "@amsterdam/design-system-react"
import { DownloadIcon } from "@amsterdam/design-system-react-icons"
import { saveAs } from "file-saver"
import { useAuth } from "react-oidc-context"
import { createExcel } from "./createExcel"
import type { ExpandedHoa } from "./createExcel"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import { cleanParamObject } from "app/api/utils/cleanParamObject"
import { makeApiUrl } from "app/api/utils/makeApiUrl"
import { Spinner } from "app/components"
import { useToast } from "app/components/toasts/useToast"
import { getHoasQueryParams, type HoasQuery } from "app/api/hooks/hoas"

const PAGE_SIZE = 1000

const buildQueryString = (params: Record<string, unknown>, page: number) => {
  const queryParams = {
    ...params,
    page,
    page_size: PAGE_SIZE
  }
  return stringifyQueryParams(cleanParamObject(queryParams))
}

const fetchHoasByPage = async (url: string, token?: string) => {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

type Props = {
  /** The filters and sorting of the overview: the Excel has the same HOAs. */
  filters: HoasQuery
}

export const DownloadHoaExcel: React.FC<Props> = ({ filters }) => {
  const auth = useAuth()
  const token = auth.user?.access_token
  const [loading, setLoading] = useState(false)
  const { showToast } = useToast()

  const queryParams = getHoasQueryParams(filters)

  const fetchAllHoas = async () => {
    setLoading(true)
    try {
      let allResults: ExpandedHoa[] = []
      const initialQueryString = buildQueryString(queryParams, 1)
      const initialUrl = `${makeApiUrl("homeowner-association")}${initialQueryString}`

      // First request to determine the total number of items
      const initialData = await fetchHoasByPage(initialUrl, token)
      const totalItems = initialData.count
      const totalPages = Math.ceil(totalItems / PAGE_SIZE)
      allResults = [...initialData.results]

      // Fetch the rest of the pages
      const fetchPagePromises = []
      for (let page = 2; page <= totalPages; page++) {
        const queryString = buildQueryString(queryParams, page)
        const url = `${makeApiUrl("homeowner-association")}${queryString}`
        fetchPagePromises.push(fetchHoasByPage(url, token))
      }

      const pageResults = await Promise.all(fetchPagePromises)
      pageResults.forEach((data) => {
        allResults = [...allResults, ...data.results]
      })

      // Create Excel and trigger download
      const workbook = createExcel(allResults)
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      })
      saveAs(blob, "ZWD-VvE.xlsx")
    } catch (error) {
      console.error("Error fetching all hoas:", error)
      showToast({
        severity: "error",
        title: "Excel niet gedownload",
        description: "Er ging iets mis. Probeer het opnieuw."
      })
    }
    setLoading(false)
  }

  return (
    <Button
      id="export-excel-button"
      variant="secondary"
      icon={loading ? <Spinner size={23} /> : <DownloadIcon />}
      iconBefore
      onClick={fetchAllHoas}
      disabled={loading}
    >
      Download Excel
    </Button>
  )
}
