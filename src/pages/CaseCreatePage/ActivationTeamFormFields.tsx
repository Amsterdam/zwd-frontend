import { useFormContext } from "react-hook-form"
import {
  DateControl,
  RadioControl,
  TextInputControl
} from "@amsterdam/ee-ads-rhf"
import {
  ACTIVATIETEAM_SUBJECTS,
  optionsActivatieteamSubjects,
  optionsActivatieteamTypes
} from "./formOptions"
import type { CaseCreateFormValues } from "./mapData"

export const ActivationTeamFormFields: React.FC = () => {
  const { clearErrors } = useFormContext<CaseCreateFormValues>()

  return (
    <>
      <RadioControl<CaseCreateFormValues>
        name="activationteam_type"
        label="Voor welke bijeenkomst wordt het VvE-activatieteam ingezet?"
        options={optionsActivatieteamTypes}
        registerOptions={{ required: "Kies een bijeenkomst." }}
      />
      <RadioControl<CaseCreateFormValues>
        name="activationteam_subject"
        label="Wat is het onderwerp van de ledenvergadering of een informatiebijeenkomst?"
        options={optionsActivatieteamSubjects}
        registerOptions={{
          required: "Kies een onderwerp.",
          onChange: () => clearErrors("activationteam_subject_other")
        }}
      />
      <TextInputControl<CaseCreateFormValues>
        name="activationteam_subject_other"
        label="Welk ander onderwerp?"
        registerOptions={{ required: "Vul het onderwerp in." }}
        shouldShow={(watch) =>
          watch("activationteam_subject") === ACTIVATIETEAM_SUBJECTS.ANDERS
        }
      />
      <DateControl<CaseCreateFormValues>
        name="activationteam_meeting_date"
        label="Wat is de datum van de bijeenkomst?"
        registerOptions={{ required: "Vul de datum van de bijeenkomst in." }}
      />
    </>
  )
}

export default ActivationTeamFormFields
