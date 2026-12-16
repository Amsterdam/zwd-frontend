import { useSearchParams } from "react-router-dom"
import { Column, Grid, Paragraph, Row } from "@amsterdam/design-system-react"
import { PageHeading } from "app/components"
import { useBpmnModels } from "app/state/rest"
import SelectBpmnModelName from "./forms/SelectBpmnModelName"
import SelectBpmnModel from "./forms/SelectBpmnModel"
import BpmnDiagram from "./BpmnDiagram"

export const BpmnPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const bpmnModelName = searchParams.get("model") ?? undefined
  const [models, { isBusy: isLoadingModels }] = useBpmnModels(bpmnModelName, {
    lazy: !bpmnModelName
  })
  // The newest version first ("0.10.0" after "0.9.0").
  const versions = (bpmnModelName ? (models ?? []) : [])
    .map(({ version }) => version)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  // Without a version in the URL: the newest, as in zaken-frontend.
  const bpmnVersion = searchParams.get("version") ?? versions[0]
  const taskSpecsParam = searchParams.get("tasks")
  const currentTaskSpecs = taskSpecsParam ? taskSpecsParam.split(",") : []

  const handleSelectModelName = (name: string) => {
    setSearchParams({ model: name })
  }

  const handleSelectVersion = (version: string) => {
    if (bpmnModelName) setSearchParams({ model: bpmnModelName, version })
  }

  return (
    <>
      <PageHeading label="BPMN" />
      <Grid.Cell span="all">
        <Column>
          <Paragraph>
            Een BPMN (Business Process Model and Notation) is een visuele
            weergave van een werkproces. Je ziet welke stappen het proces bevat,
            in welke volgorde ze worden uitgevoerd en waar keuzes of
            beslissingen worden gemaakt. Selecteer een proces en een versie om
            het bijbehorende diagram te bekijken. Je kunt het diagram
            verplaatsen door{" "}
            <strong>
              erop te klikken, de muisknop ingedrukt te houden en te slepen
            </strong>
            . Je kunt ook <strong>scrollen</strong> om verticaal te bewegen.
            Houd <strong>Shift</strong> ingedrukt tijdens het scrollen om
            horizontaal te bewegen en <strong>Ctrl</strong> om{" "}
            <strong>in en uit te zoomen</strong>.
          </Paragraph>
          <Row wrap gap="large">
            <SelectBpmnModelName
              value={bpmnModelName}
              onSelect={handleSelectModelName}
            />
            {bpmnModelName && (
              <SelectBpmnModel
                versions={versions}
                loading={isLoadingModels}
                value={bpmnVersion}
                onSelect={handleSelectVersion}
              />
            )}
          </Row>
        </Column>
      </Grid.Cell>
      {bpmnModelName && bpmnVersion && (
        // The diagram in a white area of its own, as a section on the other pages.
        <Grid.Cell span="all">
          <BpmnDiagram
            model={bpmnModelName}
            version={bpmnVersion}
            currentTaskSpecs={currentTaskSpecs}
          />
        </Grid.Cell>
      )}
    </>
  )
}

export default BpmnPage
