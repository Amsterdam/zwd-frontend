import { useState, useEffect, useMemo } from "react"
import { PageHeading, Form, FormActionButtons } from "app/components"
import { useLetterImport, useCourseParticipantImport } from "app/state/rest"
import {
  Button,
  Column,
  ErrorMessage,
  FieldSet,
  Grid,
  Heading,
  Radio,
  Accordion,
  OrderedList
} from "@amsterdam/design-system-react"
import { useUserFullName } from "app/hooks"
import ImportResult from "./ImportResult"
import { FileInputFieldCSV } from "app/components/forms"
import { downloadCsv } from "app/utils/files"
import {
  ImportType,
  ImportFormData,
  ImportResultData,
  importTypeRegistry,
  ImportTypeConfig
} from "./config/importTypes"
import type { FieldValues, UseFormReturn } from "react-hook-form"

type ImportTypeWithEmpty = ImportType | ""

// Wrapper component to receive formMethods from Form and pass to FormFieldsComponent.
const FormFieldsWrapper: React.FC<{
  config: ImportTypeConfig
  name: string
  formMethods?: UseFormReturn<FieldValues>
}> = ({ config, formMethods }) => (
  <config.FormFieldsComponent formMethods={formMethods} />
)

// A few choices: radio buttons, so you see them all at once (ADS).
const ImportTypeSelect: React.FC<{
  value: ImportTypeWithEmpty
  onChange: (value: ImportTypeWithEmpty) => void
}> = ({ value, onChange }) => (
  <FieldSet legend="Wat wil je importeren?">
    {/* In alphabetical order. */}
    {Object.values(importTypeRegistry)
      .sort((a, b) => a.label.localeCompare(b.label, "nl"))
      .map((config) => (
        <Radio
          key={config.value}
          name="importType"
          value={config.value}
          checked={value === config.value}
          onChange={() => onChange(config.value)}
        >
          {config.label}
        </Radio>
      ))}
  </FieldSet>
)

export const ImportPage: React.FC = () => {
  const [importType, setImportType] = useState<ImportTypeWithEmpty>("")
  const [importResult, setImportResult] = useState<ImportResultData | null>(
    null
  )
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const userFullName = useUserFullName()

  const [, { execPost: execLetterImport }] = useLetterImport({ lazy: true })
  const [, { execPost: execCourseParticipantImport }] =
    useCourseParticipantImport({ lazy: true })

  const importConfig = importType ? importTypeRegistry[importType] : null

  const defaultValues = useMemo(
    () =>
      importConfig ? importConfig.getDefaultValues(userFullName) : undefined,
    [importConfig, userFullName]
  )

  const onSubmit = async (data: ImportFormData) => {
    if (!importType || !importConfig) {
      setError("Selecteer een import type")
      return
    }

    setIsSubmitting(true)
    setError(null)
    setImportResult(null)

    const formData = importConfig.buildFormData(data as ImportFormData)

    let response: unknown
    if (importType === "letters") {
      response = await execLetterImport(
        formData as unknown as Partial<ImportResultData>
      )
    } else if (importType === "course-participants") {
      response = await execCourseParticipantImport(
        formData as unknown as Partial<ImportResultData>
      )
    } else {
      throw new Error("Onbekend import type")
    }

    const result =
      (response as { data?: ImportResultData })?.data ??
      (response as ImportResultData)
    if (result) {
      setImportResult(result)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else {
      setError("Er is een fout opgetreden bij het importeren")
    }

    setIsSubmitting(false)
  }

  const handleReset = () => {
    setImportResult(null)
    setError(null)
    setImportType("")
  }

  const handleDownloadFailedRows = () => {
    if (importResult?.failed_rows_data) {
      const { headers, rows } = importResult.failed_rows_data
      const importLabel =
        importTypeRegistry[importType as ImportType].labelShort.toLowerCase()
      const filename = `zwd-${importLabel}-fouten-${new Date().toISOString().split("T")[0]}.csv`
      downloadCsv(headers, rows, filename)
    }
  }

  useEffect(() => {
    if (importType) {
      setImportResult(null)
      setError(null)
    }
  }, [importType])

  if (importResult) {
    return (
      <>
        <PageHeading label="Resultaat van de import" />
        <ImportResult
          result={importResult}
          onDownloadFailedRows={
            importResult.failed_rows_data?.rows.length
              ? handleDownloadFailedRows
              : undefined
          }
        />
        <Grid.Cell span="all" appearance="transparent">
          <Button variant="secondary" onClick={handleReset}>
            Nieuwe import starten
          </Button>
        </Grid.Cell>
      </>
    )
  }

  return (
    <>
      <PageHeading label="Gegevens importeren" />
      {/* As a form page in zaken-frontend: the explanation in a white area
      of its own, beside the form on a wide window and above it otherwise. */}
      <Grid.Subgrid span="all">
        {importConfig && (
          <Grid.Cell
            as="aside"
            span={{ narrow: 4, medium: 8, wide: 4 }}
            start={{ narrow: 1, medium: 1, wide: 9 }}
            rowStart={1}
          >
            {/* The accordions are h3: smaller than an h2. */}
            <Column gap="small">
              <Heading level={2}>Uitleg</Heading>
              <importConfig.InstructionsComponent />
              <Accordion headingLevel={3}>
                <Accordion.Section label="Hoe exporteer ik een CSV-bestand vanuit Excel?">
                  <OrderedList>
                    <OrderedList.Item>Open het Excel-document</OrderedList.Item>
                    <OrderedList.Item>
                      Ga naar Bestand → Opslaan als
                    </OrderedList.Item>
                    <OrderedList.Item>
                      Kies het bestandsformaat &quot;CSV (komma&apos;s
                      gescheiden) (*.csv)&quot;
                    </OrderedList.Item>
                    <OrderedList.Item>Sla het bestand op</OrderedList.Item>
                  </OrderedList>
                </Accordion.Section>
              </Accordion>
            </Column>
          </Grid.Cell>
        )}
        <Grid.Cell
          span={{ narrow: 4, medium: 8, wide: 8 }}
          start={1}
          rowStart={importConfig ? { narrow: 2, medium: 2, wide: 1 } : 1}
        >
          <div className="ams-gap-l">
            <ImportTypeSelect value={importType} onChange={setImportType} />

            {importConfig && (
              <Form<ImportFormData>
                key={importType}
                defaultValues={defaultValues}
                onSubmit={onSubmit}
                // Not the whole width: a field of a few lines reads best.
                formGrid={{ narrow: 4, medium: 6, wide: 7 }}
              >
                <FileInputFieldCSV
                  name="file"
                  label="Welk bestand wil je importeren?"
                  validation={{
                    required: true
                  }}
                />

                <FormFieldsWrapper
                  config={importConfig}
                  name="formFieldsWrapper"
                />

                {error && <ErrorMessage>{error}</ErrorMessage>}

                <FormActionButtons
                  name="actions"
                  okText="Importeren"
                  cancelText="Annuleren"
                  loading={isSubmitting}
                  onCancel={() => setImportType("")}
                />
              </Form>
            )}
          </div>
        </Grid.Cell>
      </Grid.Subgrid>
    </>
  )
}

export default ImportPage
