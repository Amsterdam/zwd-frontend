import {
  ACTIVATIETEAM_SUBJECTS,
  APPLICATION_TYPES,
  CUSTOM_ROLE
} from "./formOptions"

type ContactValues = {
  fullname: string
  phone: string
  email: string
  role: string
  custom_role: string
}

export type CaseCreateFormValues = {
  request_date: string
  application_type: string
  advice_type: string
  activationteam_type: string
  activationteam_subject: string
  activationteam_subject_other: string
  activationteam_meeting_date: string
  contacts: ContactValues[]
  description: string
}

const EMPTY_CONTACT: ContactValues = {
  fullname: "",
  phone: "",
  email: "",
  role: "",
  custom_role: ""
}

export const EMPTY_VALUES: CaseCreateFormValues = {
  request_date: "",
  application_type: "",
  advice_type: "",
  activationteam_type: "",
  activationteam_subject: "",
  activationteam_subject_other: "",
  activationteam_meeting_date: "",
  contacts: [EMPTY_CONTACT, EMPTY_CONTACT],
  description: ""
}

/** The values for the API: without those of fields that are hidden. */
const mapData = (
  data: CaseCreateFormValues,
  homeowner_association: components["schemas"]["HomeownerAssociation"]["id"]
) =>
  ({
    request_date: data.request_date,
    application_type: data.application_type,
    advice_type:
      data.application_type === APPLICATION_TYPES.ADVIES
        ? data.advice_type
        : undefined,
    description: data.description,
    homeowner_association,
    contacts: data.contacts.map(({ custom_role, role, ...contact }) => ({
      ...contact,
      role: role === CUSTOM_ROLE ? custom_role : role
    })),
    ...(data.application_type === APPLICATION_TYPES.ACTIVATIETEAM
      ? {
          activation_team: {
            type: data.activationteam_type,
            subject:
              data.activationteam_subject === ACTIVATIETEAM_SUBJECTS.ANDERS
                ? data.activationteam_subject_other
                : data.activationteam_subject,
            meeting_date: data.activationteam_meeting_date
          }
        }
      : {})
  }) as CaseCreateInput

export default mapData

// The values of ?dummydata=true: an energy advice with two contacts.
export const DUMMY_VALUES: CaseCreateFormValues = {
  ...EMPTY_VALUES,
  request_date: "2025-09-15",
  application_type: "Advies",
  advice_type: "Energieadvies",
  contacts: [
    {
      fullname: "Chewbacca",
      email: "chewbacca@starwars.org",
      phone: "0612345678",
      role: "Bestuurslid",
      custom_role: ""
    },
    {
      fullname: "Han Solo",
      email: "hansolo@starwars.org",
      phone: "0031611112222",
      role: "VvE-lid",
      custom_role: ""
    }
  ],
  description: "Dit is een toelichting test"
}
