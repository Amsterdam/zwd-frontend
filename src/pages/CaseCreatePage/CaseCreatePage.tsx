import { useForm, useWatch } from "react-hook-form"
import {
  Column,
  DataList,
  Grid,
  Heading,
  Skeleton
} from "@amsterdam/design-system-react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
  DateControl,
  RadioControl,
  TextAreaControl
} from "@amsterdam/ee-ads-rhf"
import { Form, PageHeading } from "@/components"
import { useToast } from "@/components/toasts/useToast"
import { useCaseCreate, useHomeownerAssociation } from "@/api/hooks"
import { capitalizeOrDash } from "@/pages/AddressPage/HoaDescription"
import ContactsFormFields from "./ContactsFormFields"
import ActivationTeamFormFields from "./ActivationTeamFormFields"
import {
  optionsApplicationTypes,
  adviceOptionsForSmallHoa,
  adviceOptionsForLargeHoa,
  APPLICATION_TYPES
} from "./formOptions"
import mapData, {
  DUMMY_VALUES,
  EMPTY_VALUES,
  type CaseCreateFormValues
} from "./mapData"

const DUMMY_DATA_PARAM = "dummydata"
const MAX_LENGTH = 1000

export const CaseCreatePage: React.FC = () => {
  const { hoaId } = useParams<{ hoaId: string }>()
  const { mutate: createCase, isPending } = useCaseCreate()
  const { data: hoa, isLoading } = useHomeownerAssociation(Number(hoaId))
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [searchParams] = useSearchParams()

  // ?dummydata=true fills in the form with an energy advice, to test with
  // (see the README).
  const form = useForm<CaseCreateFormValues>({
    defaultValues:
      searchParams.get(DUMMY_DATA_PARAM) === "true"
        ? DUMMY_VALUES
        : EMPTY_VALUES
  })
  const [applicationType, adviceType, activationTeamType] = useWatch({
    control: form.control,
    name: ["application_type", "advice_type", "activationteam_type"]
  })
  const isAdvice = applicationType === APPLICATION_TYPES.ADVIES
  const isActivationTeam = applicationType === APPLICATION_TYPES.ACTIVATIETEAM
  // The contacts come once it is clear what the application is about.
  const showContacts =
    (isAdvice && adviceType !== "") ||
    (isActivationTeam && activationTeamType !== "")

  // The questions below it change: what was wrong with them does not count.
  const onChangeApplicationType = () =>
    form.clearErrors([
      "advice_type",
      "activationteam_type",
      "activationteam_subject",
      "activationteam_subject_other",
      "activationteam_meeting_date",
      "contacts"
    ])

  const onSubmit = (data: CaseCreateFormValues) => {
    if (!hoaId) return
    const homeowner_association = Number(hoaId)
    const values = mapData(data, homeowner_association)
    const showError = () =>
      showToast({
        severity: "error",
        title: "Zaak niet aangemaakt",
        description: "Er ging iets mis. Probeer het opnieuw."
      })
    createCase(values, {
      onSuccess: (createdCase) => {
        if (!createdCase?.id) {
          showError()
          return
        }
        void navigate(`/zaken/${createdCase.id}`)
        showToast({ severity: "success", title: "Zaak aangemaakt" })
      },
      onError: showError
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
          {isLoading || !hoa ? (
            <Skeleton>
              <Skeleton.Heading />
              <Skeleton.Paragraph lines={3} />
            </Skeleton>
          ) : (
            <Column>
              <Heading level={2}>{hoa.name}</Heading>
              <DataList>
                {[
                  { label: "Stadsdeel", value: capitalizeOrDash(hoa.district) },
                  { label: "Wijk", value: capitalizeOrDash(hoa.wijk) },
                  // A small HOA has fewer types of advice to choose from.
                  {
                    label: "Aantal woningen",
                    value: capitalizeOrDash(hoa.number_of_apartments)
                  }
                ].map(({ label, value }) => (
                  <DataList.Item key={label}>
                    <DataList.Key>{label}</DataList.Key>
                    <DataList.Value>{value}</DataList.Value>
                  </DataList.Item>
                ))}
              </DataList>
            </Column>
          )}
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
              form={form}
              onSubmit={onSubmit}
              okText="Zaak aanmaken"
              onCancel={() => void navigate(-1)}
              isPending={isPending}
            >
              <DateControl<CaseCreateFormValues>
                name="request_date"
                label="Wat is de aanvraagdatum?"
                registerOptions={{ required: "Vul de aanvraagdatum in." }}
              />
              <RadioControl<CaseCreateFormValues>
                name="application_type"
                label="Waarvoor is de aanvraag?"
                options={optionsApplicationTypes}
                registerOptions={{
                  required: "Kies waarvoor de aanvraag is.",
                  onChange: onChangeApplicationType
                }}
              />
              {isAdvice && (
                <RadioControl<CaseCreateFormValues>
                  name="advice_type"
                  label="Wat is het adviestype?"
                  options={adviceOptions}
                  registerOptions={{ required: "Kies een adviestype." }}
                />
              )}
              {isActivationTeam && <ActivationTeamFormFields />}
              {showContacts && <ContactsFormFields />}
              <TextAreaControl<CaseCreateFormValues>
                name="description"
                label="Toelichting"
                rows={4}
                registerOptions={{
                  maxLength: {
                    value: MAX_LENGTH,
                    message: `Gebruik maximaal ${MAX_LENGTH} tekens.`
                  }
                }}
              />
            </Form>
          )}
        </Grid.Cell>
      </Grid.Subgrid>
    </>
  )
}
