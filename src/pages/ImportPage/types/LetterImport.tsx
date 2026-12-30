import {
  Paragraph,
  Accordion,
  UnorderedList
} from "@amsterdam/design-system-react"
import {
  DateControl,
  TextAreaControl,
  TextInputControl
} from "@amsterdam/ee-ads-rhf"
import type { ImportFormData } from "../config/importTypes"

export const ImportInstructions: React.FC = () => (
  <>
    <Accordion headingLevel={3}>
      <Accordion.Section label="Wat gebeurt er bij het importeren van verzonden VvE-brieven?">
        <UnorderedList>
          <UnorderedList.Item>
            Bij een match met een VvE wordt een contactmelding aangemaakt. Deze
            is terug te vinden in het communicatieoverzicht van deze VvE. Er
            wordt maar één contactmelding aangemaakt per VvE, ongeacht hoe vaak
            deze voorkomt in het bronbestand.
          </UnorderedList.Item>
          <UnorderedList.Item>
            Fouten tijdens het importeren worden na de import weergegeven.
          </UnorderedList.Item>
          <UnorderedList.Item>
            Een import kan altijd opnieuw worden uitgevoerd. Reeds aangemaakte
            contactmeldingen worden niet opnieuw aangemaakt, tenzij de gekozen
            verzenddatum van de brief verschilt van de vorige import.
          </UnorderedList.Item>
        </UnorderedList>
      </Accordion.Section>
    </Accordion>

    <Accordion headingLevel={3}>
      <Accordion.Section label="Welke kolommen moet het document bevatten?">
        <Paragraph>Het document moet de volgende kolommen bevatten:</Paragraph>
        <UnorderedList>
          <UnorderedList.Item>
            <strong>VvE</strong>: Statutaire naam van de VvE
          </UnorderedList.Item>
        </UnorderedList>
      </Accordion.Section>
    </Accordion>
  </>
)

export const ImportFormFields: React.FC = () => (
  <>
    <DateControl<ImportFormData>
      name="date"
      label="Wanneer is de brief verzonden?"
      registerOptions={{ required: "Vul in wanneer de brief is verzonden." }}
    />
    <TextInputControl<ImportFormData>
      name="author_name"
      label="Naam auteur"
      size={40}
      registerOptions={{ required: "Vul de naam van de auteur in." }}
    />
    <TextAreaControl<ImportFormData>
      name="description"
      label="Beschrijving"
      rows={4}
      registerOptions={{ required: "Vul een beschrijving in." }}
    />
  </>
)
