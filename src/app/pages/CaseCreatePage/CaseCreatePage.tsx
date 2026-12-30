import React, { useState } from "react"
import {
  Column,
  DataList,
  Grid,
  Heading,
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
import { useHomeownerAssociation } from "app/api/hooks"
import { useCaseCreate } from "app/state/rest"
import { capitalizeOrDash } from "app/pages/AddressPage/HoaDescription"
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
  const { data: hoa, isLoading } = useHomeownerAssociation(Number(hoaId))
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
    const showError = () =>
      showToast({
        severity: "error",
        title: "Zaak niet aangemaakt",
        description: "Er ging iets mis. Probeer het opnieuw."
      })
    execPost(values)
      .then((resp) => {
        const zaakId = (resp as ExecPostResponse)?.data?.id
        if (zaakId) {
          void navigate(`/zaken/${zaakId}`)
          showToast({ severity: "success", title: "Zaak aangemaakt" })
        } else {
          // On an error the response is empty (the error is logged already).
          showError()
        }
      })
      .catch((err: unknown) => {
        console.error("Error creating case:", err)
        showError()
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
      {/* As the import page and a form page in zaken-frontend: what the form
      is about in a white area of its own, beside the form on a wide window and
      above it otherwise. */}
      <Grid.Subgrid span="all">
        <Grid.Cell
          as="aside"
          span={{ narrow: 4, medium: 8, wide: 4 }}
          start={{ narrow: 1, medium: 1, wide: 9 }}
          rowStart={1}
        >
          <Column gap="small">
            <Heading level={2}>VvE</Heading>
            {isLoading || !hoa ? (
              <Skeleton>
                <Skeleton.Paragraph lines={3} />
              </Skeleton>
            ) : (
              // As on the VvE details: where the VvE is.
              <DataList>
                {[
                  { label: "Statutaire naam", value: hoa.name },
                  { label: "Stadsdeel", value: capitalizeOrDash(hoa.district) },
                  { label: "Wijk", value: capitalizeOrDash(hoa.wijk) }
                ].map(({ label, value }) => (
                  <DataList.Item key={label}>
                    <DataList.Key>{label}</DataList.Key>
                    <DataList.Value>{value}</DataList.Value>
                  </DataList.Item>
                ))}
              </DataList>
            )}
          </Column>
        </Grid.Cell>
        <Grid.Cell
          span={{ narrow: 4, medium: 8, wide: 8 }}
          start={1}
          rowStart={{ narrow: 2, medium: 2, wide: 1 }}
        >
          {isLoading ? (
            <Skeleton>
              <Skeleton.Paragraph lines={6} />
            </Skeleton>
          ) : (
            <Form
              onSubmit={onSubmit}
              defaultValues={defaultValues}
              formGrid={{ narrow: 4, medium: 6, wide: 7 }}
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
        </Grid.Cell>
      </Grid.Subgrid>
    </>
  )
}
