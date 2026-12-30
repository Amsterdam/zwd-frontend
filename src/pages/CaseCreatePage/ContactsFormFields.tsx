import { useFormContext } from "react-hook-form"
import { FieldSet } from "@amsterdam/design-system-react"
import { SelectControl, TextInputControl } from "@amsterdam/ee-ads-rhf"
import { validationEmail, validationPhone } from "@/utils"
import { OPTIONS_ROLE_FUNCTIONS, CUSTOM_ROLE } from "./formOptions"
import type { CaseCreateFormValues } from "./mapData"

const ROLE_OPTIONS = [
  { value: "", label: "Maak een keuze" },
  ...OPTIONS_ROLE_FUNCTIONS
]

export const ContactsFormFields: React.FC = () => {
  const { clearErrors } = useFormContext<CaseCreateFormValues>()

  return (
    <>
      {["Eerste", "Tweede"].map((nth, index) => {
        // In the list of errors above the form: which of the two it is about.
        const contact = `de ${nth.toLowerCase()} contactpersoon`
        const name = `contacts.${index}` as const
        return (
          <FieldSet key={nth} legend={`${nth} contactpersoon`}>
            <TextInputControl<CaseCreateFormValues>
              name={`${name}.fullname`}
              label="Naam"
              inFieldSet
              size={40}
              registerOptions={{ required: `Vul de naam van ${contact} in.` }}
            />
            <TextInputControl<CaseCreateFormValues>
              name={`${name}.phone`}
              label="Telefoon"
              inFieldSet
              type="tel"
              size={14}
              registerOptions={{
                ...validationPhone,
                required: `Vul het telefoonnummer van ${contact} in.`
              }}
            />
            <TextInputControl<CaseCreateFormValues>
              name={`${name}.email`}
              label="E-mail"
              inFieldSet
              type="email"
              size={40}
              registerOptions={{
                ...validationEmail,
                required: `Vul het e-mailadres van ${contact} in.`
              }}
            />
            <SelectControl<CaseCreateFormValues>
              name={`${name}.role`}
              label="Functie in VvE"
              inFieldSet
              options={ROLE_OPTIONS}
              registerOptions={{
                required: `Kies de functie van ${contact}.`,
                onChange: () => clearErrors(`${name}.custom_role`)
              }}
            />
            <TextInputControl<CaseCreateFormValues>
              name={`${name}.custom_role`}
              label="Specificeer functie"
              inFieldSet
              // As wide as in the contact dialog.
              size={40}
              registerOptions={{
                required: `Vul de functie van ${contact} in.`
              }}
              shouldShow={(watch) => watch(`${name}.role`) === CUSTOM_ROLE}
            />
          </FieldSet>
        )
      })}
    </>
  )
}

export default ContactsFormFields
