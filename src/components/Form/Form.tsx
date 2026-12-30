import { MouseEvent, ReactNode, useEffect, useRef } from "react"
import {
  FieldValues,
  FormProvider,
  SubmitHandler,
  UseFormReturn,
  useFormState
} from "react-hook-form"
import {
  ActionGroup,
  Button,
  Grid,
  GridColumnNumbers,
  InvalidFormAlert
} from "@amsterdam/design-system-react"
import { useToast } from "@/components/toasts/useToast"
import withExceptionCapturing from "@/utils/withExceptionCapturing"
import { Spinner } from "../Spinner/Spinner"
import { mapErrorsToAlert } from "./mapErrorsToAlert"

type Props<T extends FieldValues> = {
  /** The form the fields (the children) belong to. */
  form: UseFormReturn<T>
  onSubmit: SubmitHandler<T>
  okText: string
  /** While saving: it can not be submitted again. */
  isPending?: boolean
  onCancel: () => void
  /**
   * How many columns of the white area the form takes: fields are narrower
   * than the area they are in.
   */
  span?: GridColumnNumbers
  children: ReactNode
}

/** To the field itself, without "#..." in the URL: then "back" stays here. */
const goToField = (event: MouseEvent<HTMLDivElement>) => {
  const link = (event.target as HTMLElement).closest("a")
  const id = link?.getAttribute("href")?.slice(1)
  if (!id) return
  event.preventDefault()
  document.getElementById(id)?.focus()
}

/**
 * A form on a page (after FormPage of zaken-frontend), with the fields of
 * @amsterdam/ee-ads-rhf. The button is always on: what is wrong after a try to
 * send it is listed above the fields, and said at each field. For a short form
 * in a dialog: FormDialog.
 */
export const Form = <T extends FieldValues>({
  form,
  onSubmit,
  okText,
  isPending = false,
  onCancel,
  span = { narrow: 4, medium: 6, wide: 7 },
  children
}: Props<T>) => {
  const { showToast } = useToast()
  const { errors, submitCount } = useFormState({ control: form.control })
  const alertErrors = mapErrorsToAlert(errors)
  const alertRef = useRef<HTMLDivElement>(null)

  // After every try with errors, and not when an error comes back while you
  // are typing (as focusOnRender would).
  useEffect(() => {
    if (submitCount > 0) alertRef.current?.focus()
  }, [submitCount])

  return (
    <Grid className="grid-in-cell">
      <Grid.Cell span={span} appearance="transparent">
        <FormProvider {...form}>
          <form
            noValidate
            className="ams-gap-l"
            onSubmit={withExceptionCapturing(form.handleSubmit(onSubmit), () =>
              showToast({
                severity: "error",
                title: "Er ging iets mis",
                description:
                  "Het formulier is niet verstuurd. Probeer het opnieuw."
              })
            )}
          >
            {alertErrors.length > 0 && (
              <InvalidFormAlert
                ref={alertRef}
                errors={alertErrors}
                heading="Verbeter de fouten voor je verder gaat"
                headingLevel={2}
                focusOnRender={false}
                onClick={goToField}
              />
            )}
            {children}
            {/* In a block of its own, or the form stretches the buttons. */}
            <div>
              <ActionGroup>
                <Button type="submit" disabled={isPending}>
                  {okText}
                  <Spinner loading={isPending} size={24} color="#FFFFFF" />
                </Button>
                <Button variant="secondary" onClick={onCancel}>
                  Annuleren
                </Button>
              </ActionGroup>
            </div>
          </form>
        </FormProvider>
      </Grid.Cell>
    </Grid>
  )
}

export default Form
