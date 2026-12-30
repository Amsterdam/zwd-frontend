import { useMemo, useState } from "react"
import { Dialog } from "@amsterdam/design-system-react"
import { useDialog } from "app/hooks"
import {
  Form,
  FormActionButtons,
  SelectField,
  CheckboxField,
  TextInputField,
  DateInputField
} from "app/components"
import { useCreateOrUpdateContacts } from "app/api/hooks"
import {
  CUSTOM_ROLE,
  OPTIONS_ROLE_FUNCTIONS
} from "app/pages/CaseCreatePage/formOptions"
import { validationRequired, validationEmail, validationPhone } from "app/utils"
import { useToast } from "app/components/toasts/useToast"

export const FormMode = {
  ADD: "add",
  EDIT: "edit"
} as const

export type FormMode = (typeof FormMode)[keyof typeof FormMode]

type Contact = components["schemas"]["Contact"]

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
  dialogId: string
  mode: FormMode
  contact?: Contact
}

type FormValues = {
  fullname: string
  email: string
  phone: string
  role: string
  role_custom?: string
  is_primary?: boolean
  course_date?: string
}

const resolveDefaultValues = (
  mode: FormMode,
  contact?: Contact
): FormValues => {
  if (mode === FormMode.EDIT && contact) {
    const defaultRole =
      OPTIONS_ROLE_FUNCTIONS.find((o) => o.label === contact.role)?.value ??
      CUSTOM_ROLE
    const defaultRoleCustom = defaultRole === CUSTOM_ROLE ? contact.role : ""
    return {
      fullname: contact.fullname,
      email: contact.email,
      phone: contact.phone,
      role: defaultRole,
      role_custom: defaultRoleCustom,
      is_primary: contact.is_primary,
      course_date: contact.course_date || ""
    }
  }
  return {
    fullname: "",
    email: "",
    phone: "",
    role: "",
    role_custom: "",
    is_primary: false,
    course_date: ""
  }
}

const resolveSubmittedRole = (values: FormValues, fallbackRole?: string) =>
  values.role === CUSTOM_ROLE
    ? (values.role_custom ?? fallbackRole ?? "")
    : values.role

export const AddOrEditHoaContactDialog: React.FC<Props> = ({
  hoaId,
  dialogId,
  mode,
  contact
}) => {
  const { closeDialog } = useDialog(dialogId)
  const { mutate: saveContacts, isPending } = useCreateOrUpdateContacts(hoaId)
  const { showToast } = useToast()

  // Memoized: the form is reset when it gets another object, so not on every
  // render (e.g. when saving failed).
  const defaultValues = useMemo(
    () => resolveDefaultValues(mode, contact),
    [mode, contact]
  )
  // A new form after a contact is added: empty for the next one.
  const [addedCount, setAddedCount] = useState(0)

  const onSubmit = (values: FormValues) => {
    const roleValue = resolveSubmittedRole(values, contact?.role)

    const isAdd = mode === FormMode.ADD
    saveContacts(
      {
        contacts: [
          {
            ...(mode === FormMode.EDIT && contact ? { id: contact.id } : {}),
            fullname: values.fullname,
            email: values.email,
            phone: values.phone,
            role: roleValue as string,
            is_primary: values.is_primary ?? false,
            course_date: values.course_date || null
          }
        ]
      },
      {
        // On an error the dialog stays open, with what was filled in.
        onSuccess: () => {
          closeDialog()
          if (isAdd) setAddedCount((count) => count + 1)
          showToast({
            severity: "success",
            title: isAdd
              ? "Contactpersoon toegevoegd"
              : "Contactpersoon opgeslagen",
            description: (
              <>
                <strong>{values.fullname}</strong>{" "}
                {isAdd ? "is toegevoegd." : "is opgeslagen."}
              </>
            )
          })
        }
      }
    )
  }

  const heading =
    mode === FormMode.ADD ? "Contactpersoon toevoegen" : "Bewerk contactpersoon"

  const okText = mode === FormMode.ADD ? "Toevoegen" : "Opslaan"

  return (
    <Dialog id={dialogId} heading={heading}>
      <Form<FormValues>
        key={addedCount}
        defaultValues={defaultValues}
        onSubmit={onSubmit}
      >
        <TextInputField
          name="fullname"
          id={`${dialogId}_fullname`}
          label="Naam"
          validation={validationRequired}
          // As wide as what goes in, as the other fields.
          size={40}
        />
        <TextInputField
          name="email"
          id={`${dialogId}_email`}
          label="E-mail"
          type="email"
          validation={validationEmail}
          size={40}
        />
        <TextInputField
          name="phone"
          id={`${dialogId}_phone`}
          label="Telefoon"
          type="tel"
          validation={validationPhone}
        />
        <SelectField
          name="role"
          id={`${dialogId}_role`}
          label="Functie in VvE"
          options={OPTIONS_ROLE_FUNCTIONS}
          hasDefaultOption={true}
          validation={validationRequired}
        />
        <TextInputField
          name="role_custom"
          id={`${dialogId}_role_custom`}
          label="Specificeer functie"
          validation={validationRequired}
          size={40}
          shouldShow={(values) => values.role === CUSTOM_ROLE}
        />
        <CheckboxField
          name="is_primary"
          id={`${dialogId}_is_primary`}
          label="Is primair VvE-contact"
          validation={{ required: false }}
        />
        <DateInputField
          name="course_date"
          label="Cursusdatum"
          type="date"
          validation={{ required: false }}
        />
        <FormActionButtons
          name="actions"
          okText={okText}
          cancelText="Annuleren"
          loading={isPending}
          onCancel={closeDialog}
        />
      </Form>
    </Dialog>
  )
}

export default AddOrEditHoaContactDialog
