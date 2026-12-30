import { ReactNode, useId } from "react"
import {
  FieldValues,
  FormProvider,
  SubmitHandler,
  UseFormReturn,
  useFormState
} from "react-hook-form"
import { ActionGroup, Button, Dialog } from "@amsterdam/design-system-react"
import { OpenDialog } from "../OpenDialog/OpenDialog"
import { Spinner } from "../Spinner/Spinner"

type Props<T extends FieldValues> = {
  heading: string
  /**
   * The form the fields (the children) belong to. With `mode: "onChange"` a
   * field says what is wrong while you fill it in.
   */
  form: UseFormReturn<T>
  onSubmit: SubmitHandler<T>
  okText?: string
  /** While saving: it can not be submitted again. */
  isPending?: boolean
  onClose: () => void
  children: ReactNode
}

/**
 * A short form in a dialog (after zaken-frontend), with the fields of
 * @amsterdam/ee-ads-rhf. The button is off until the form is valid. Open for
 * as long as it is rendered, see OpenDialog.
 */
export const FormDialog = <T extends FieldValues>({
  heading,
  form,
  onSubmit,
  okText = "Opslaan",
  isPending = false,
  onClose,
  children
}: Props<T>) => {
  const formId = useId()
  const { isValid } = useFormState({ control: form.control })

  return (
    <OpenDialog
      heading={heading}
      onClose={onClose}
      footer={
        <ActionGroup>
          {/* The footer is outside the form. A real submit button, so Enter
              in a field works too. */}
          <Button type="submit" form={formId} disabled={isPending || !isValid}>
            {okText}
            <Spinner loading={isPending} size={24} color="#FFFFFF" />
          </Button>
          <Button variant="secondary" onClick={Dialog.close}>
            Annuleren
          </Button>
        </ActionGroup>
      }
    >
      {/* Not the FormProvider of ee-ads-rhf: its form can't have an id. */}
      <FormProvider {...form}>
        <form
          id={formId}
          noValidate
          className="ams-gap-l ams-mb-l"
          onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}
        >
          {children}
        </form>
      </FormProvider>
    </OpenDialog>
  )
}

export default FormDialog
