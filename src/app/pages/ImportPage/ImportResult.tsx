import { Alert, Button, Grid, Paragraph } from "@amsterdam/design-system-react"
import { DownloadIcon } from "@amsterdam/design-system-react-icons"
import { SectionHeading, Table } from "app/components"

type ImportResult = {
  counts?: Record<string, number>
  messages?: string[]
  warnings?: string[]
  errors?: Array<{
    row_number: number
    field?: string | null
    message: string
  }>
}

type ImportResultProps = {
  result: ImportResult
  /** When there are rows that failed: to download them, beside "Fouten". */
  onDownloadFailedRows?: () => void
}

type RowError = {
  row_number: number
  field: string | null
  message: string
}

const ImportResult: React.FC<ImportResultProps> = ({
  result,
  onDownloadFailedRows
}) => {
  const hasErrors = result.errors && result.errors.length > 0
  const hasCounts = result.counts && Object.keys(result.counts).length > 0

  // Check for CSV structure errors in the first row (missing required columns as heading names)
  const csvStructureError = result.errors?.find(
    (error) => error.row_number === 0
  )

  const errorColumns = [
    {
      header: "Rij",
      dataIndex: "row_number"
    },
    {
      header: "Kolomnaam",
      dataIndex: "field",
      render: (_text: string, record: RowError) => record.field || "-"
    },
    {
      header: "Foutmelding",
      dataIndex: "message"
    }
  ]

  return (
    <>
      {/* The message below the title, outside the white area. */}
      <Grid.Cell span="all" appearance="transparent">
        {csvStructureError && (
          <Alert
            severity="error"
            heading="De structuur van het CSV-bestand is niet correct"
            headingLevel={2}
          >
            <Paragraph>
              <strong>Foutmelding:</strong>
              <br />
              {csvStructureError.message}
            </Paragraph>
          </Alert>
        )}

        {hasCounts && !csvStructureError && (
          <Alert
            severity={hasErrors ? "warning" : "success"}
            heading={
              hasErrors
                ? "De import is deels geslaagd"
                : "De import is geslaagd"
            }
            headingLevel={2}
          >
            {hasErrors ? (
              <Paragraph>
                Let op:{" "}
                <strong>
                  {result.counts?.failed} van de {result.counts?.total} rijen
                </strong>{" "}
                konden niet worden geïmporteerd.
                <br />
                Bekijk hieronder de specifieke fouten. Je kunt de data
                downloaden, aanpassen en opnieuw importeren.
              </Paragraph>
            ) : (
              <Paragraph>
                Alle <strong>{result.counts?.total} rijen</strong> zijn
                succesvol geïmporteerd.
              </Paragraph>
            )}
          </Alert>
        )}
      </Grid.Cell>

      {hasErrors && !csvStructureError && (
        <Grid.Cell span="all" as="section">
          <SectionHeading
            title={`Fouten (${result.errors?.length})`}
            action={
              onDownloadFailedRows && (
                <Button
                  variant="secondary"
                  onClick={onDownloadFailedRows}
                  icon={DownloadIcon}
                  iconBefore
                >
                  Download fouten
                </Button>
              )
            }
          />
          <Table<RowError>
            columns={errorColumns}
            data={result.errors as RowError[]}
            pagination={{ pageSize: 100 }}
          />
        </Grid.Cell>
      )}
    </>
  )
}

export default ImportResult
