import { useEffect } from "react"
import { useForm } from "react-hook-form"
import {
  CheckboxControl,
  DateControl,
  SelectControl,
  TextInputControl
} from "@amsterdam/ee-ads-rhf"
import { FormDialog } from "@/components"
import {
  CUSTOM_ROLE,
  OPTIONS_ROLE_FUNCTIONS
} from "@/pages/CaseCreatePage/formOptions"
import { validationEmail, validationPhone } from "@/utils"

type Contact = components["schemas"]["Contact"]

export type ContactData = {
  fullname: string
  email: string
  phone: string
  role: string
  is_primary: boolean
  course_date: string | null
}

type FormValues = {
  fullname: string
  email: string
  phone: string
  role: string
  role_custom: string
  is_primary: boolean
  course_date: string
}

type Props = {
  /** The contact to change; none for a new one. */
  contact?: Contact
  heading: string
  okText: string
  onSubmit: (contact: ContactData) => void
  onClose: () => void
  isPending: boolean
}

const EMPTY_VALUES: FormValues = {
  fullname: "",
  email: "",
  phone: "",
  role: "",
  role_custom: "",
  is_primary: false,
  course_date: ""
}

const ROLE_OPTIONS = [
  { value: "", label: "Maak een keuze" },
  ...OPTIONS_ROLE_FUNCTIONS
]

const getDefaultValues = (contact: Contact): FormValues => {
  const role =
    OPTIONS_ROLE_FUNCTIONS.find(({ label }) => label === contact.role)?.value ??
    CUSTOM_ROLE
  return {
    fullname: contact.fullname,
    email: contact.email,
    phone: contact.phone,
    role,
    role_custom: role === CUSTOM_ROLE ? contact.role : "",
    is_primary: contact.is_primary ?? false,
    course_date: contact.course_date ?? ""
  }
}

export const HoaContactDialog: React.FC<Props> = ({
  contact,
  heading,
  okText,
  onSubmit,
  onClose,
  isPending
}) => {
  const form = useForm<FormValues>({
    defaultValues: contact ? getDefaultValues(contact) : EMPTY_VALUES,
    mode: "onChange",
    // A hidden field does not count: the form can be sent without it.
    shouldUnregister: true
  })

  // An existing contact can have a value that is not valid (e.g. imported): say
  // so at once, as the button is off then.
  const { trigger } = form
  const isExisting = !!contact
  useEffect(() => {
    if (isExisting) void trigger()
  }, [isExisting, trigger])

  const handleSubmit = ({ role, role_custom, ...values }: FormValues) =>
    onSubmit({
      ...values,
      role: role === CUSTOM_ROLE ? role_custom : role,
      course_date: values.course_date || null
    })

  return (
    <FormDialog
      heading={heading}
      form={form}
      onSubmit={handleSubmit}
      onClose={onClose}
      okText={okText}
      isPending={isPending}
    >
      {/* As wide as what goes in. */}
      <TextInputControl<FormValues>
        name="fullname"
        label="Naam"
        size={40}
        registerOptions={{ required: "Vul een naam in." }}
      />
      <TextInputControl<FormValues>
        name="email"
        label="E-mail"
        type="email"
        size={40}
        registerOptions={validationEmail}
      />
      <TextInputControl<FormValues>
        name="phone"
        label="Telefoon"
        type="tel"
        size={14}
        registerOptions={validationPhone}
      />
      <SelectControl<FormValues>
        name="role"
        label="Functie in VvE"
        options={ROLE_OPTIONS}
        registerOptions={{ required: "Kies een functie." }}
      />
      <TextInputControl<FormValues>
        name="role_custom"
        label="Specificeer functie"
        size={40}
        registerOptions={{ required: "Vul een functie in." }}
        shouldShow={(watch) => watch("role") === CUSTOM_ROLE}
      />
      <CheckboxControl<FormValues>
        name="is_primary"
        label="Is primair VvE-contact"
      />
      <DateControl<FormValues> name="course_date" label="Cursusdatum" />
    </FormDialog>
  )
}

export default HoaContactDialog
