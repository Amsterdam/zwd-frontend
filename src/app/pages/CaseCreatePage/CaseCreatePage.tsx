import React, { useState } from "react"
import {
  Column,
  Grid,
  Heading,
  Paragraph,
  Skeleton
} from "@amsterdam/design-system-react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
  DateInputField,
  PageHeading,
  Form,
  RadioGroupFieldSet,
  TextAreaField,
  FormActionButtons
} from "app/components"
import { useToast } from "app/components/toasts/useToast"
import { useCaseCreate, useHomeownerAssociation } from "app/state/rest"
import ContactsFormFields from "./ContactsFormFields"
import ActivationTeamFormFields from "./ActivationTeamFormFields"
import {
  optionsApplicationTypes,
  adviceOptionsForSmallHoa,
  adviceOptionsForLargeHoa,
  ADVIES_TYPES,
  APPLICATION_TYPES,
  ACTIVATIETEAM_TYPES
} from "./formOptions"
import mapData, { defaultDummyValues } from "./mapData"
import type { CaseCreateFormTypes } from "./mapData"

const DUMMY_DATA_PARAM = "dummydata"

type ExecPostResponse = {
  data: {
    id: number
  }
}

export const CaseCreatePage: React.FC = () => {
  const { hoaId } = useParams<{ hoaId: string }>()
  const [loading, setLoading] = useState<boolean>(false)
  const [, { execPost }] = useCaseCreate()
  const [hoa, { isBusy }] = useHomeownerAssociation(Number(hoaId))
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()

  // ?dummydata=true fills in the form with an energy advice, to test with
  // (see the README).
  const defaultValues =
    searchParams.get(DUMMY_DATA_PARAM) === "true"
      ? defaultDummyValues
      : undefined

  const onSubmit = (data: CaseCreateFormTypes) => {
    if (!hoaId) return
    const homeowner_association = Number(hoaId)
    setLoading(true)
    const values = mapData(data, homeowner_association)
    execPost(values)
      .then((resp) => {
        const zaakId = (resp as ExecPostResponse)?.data?.id
        if (zaakId) {
          void navigate(`/zaken/${zaakId}`)
          showToast({ severity: "success", title: "Zaak aangemaakt" })
        }
      })
      .catch((err) => {
        console.log("Error creating case:", err)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const adviceOptions = hoa?.is_small
    ? adviceOptionsForSmallHoa
    : adviceOptionsForLargeHoa

  return (
    <>
      <PageHeading label="Nieuwe zaak aanmaken" />
      {/* As a form page in zaken-frontend: what it is about, then the form. */}
      <Grid.Cell span="all">
        <Column gap="x-large">
          <Column gap="small">
            <Heading level={2}>VvE</Heading>
            {isBusy ? (
              <Skeleton>
                <Skeleton.Paragraph lines={1} />
              </Skeleton>
            ) : (
              <Paragraph>{hoa?.name}</Paragraph>
            )}
          </Column>
          {isBusy ? (
            <Skeleton>
              <Skeleton.Paragraph lines={6} />
            </Skeleton>
          ) : (
            <Form
              onSubmit={onSubmit}
              defaultValues={defaultValues}
              formGrid={{ narrow: 4, medium: 6, wide: 6 }}
            >
              <DateInputField
                name="request_date"
                label="Wat is de aanvraagdatum?"
                validation={{ required: true }}
              />
              <RadioGroupFieldSet
                name="application_type"
                label="Waarvoor is de aanvraag?"
                options={optionsApplicationTypes}
                validation={{ required: true }}
              />
              <RadioGroupFieldSet
                name="advice_type"
                label="Wat is het adviestype?"
                options={adviceOptions}
                validation={{ required: true }}
                shouldShow={(formValues) =>
                  formValues.application_type === APPLICATION_TYPES.ADVIES
                }
              />
              <ActivationTeamFormFields
                name="ACTIVATION_TEAM_FORM"
                shouldShow={(formValues) =>
                  formValues.application_type ===
                  APPLICATION_TYPES.ACTIVATIETEAM
                }
              />
              <ContactsFormFields
                name="CONTACTS_FORM"
                shouldShow={(formValues) =>
                  (formValues.application_type === APPLICATION_TYPES.ADVIES &&
                    (formValues.advice_type === ADVIES_TYPES.ENERGIEADVIES ||
                      formValues.advice_type ===
                        ADVIES_TYPES.HAALBAARHEIDSONDERZOEK)) ||
                  (formValues.application_type ===
                    APPLICATION_TYPES.ACTIVATIETEAM &&
                    (formValues.activationteam_type ===
                      ACTIVATIETEAM_TYPES.INFORMATIEBIJEENKOMST ||
                      formValues.activationteam_type ===
                        ACTIVATIETEAM_TYPES.LEDENVERGADERING))
                }
              />
              <TextAreaField
                name="description"
                label="Toelichting"
                validation={{ required: false, maxLength: 1000 }}
              />
              <FormActionButtons
                okText="Zaak aanmaken"
                onCancel={() => void navigate(-1)}
                loading={loading}
                name="ACTION_BUTTONS"
              />
            </Form>
          )}
        </Column>
      </Grid.Cell>
    </>
  )
}
