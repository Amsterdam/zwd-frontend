import React, { ReactNode, useEffect } from "react"
import {
  useForm,
  UseFormReturn,
  FieldValues,
  DefaultValues
} from "react-hook-form"
import { Grid, GridColumnNumbers } from "@amsterdam/design-system-react"
import withExceptionCapturing from "app/utils/withExceptionCapturing"
import { useToast } from "app/components/toasts/useToast"

type FormProps<T extends FieldValues> = {
  defaultValues?: DefaultValues<T>
  children: ReactNode
  onSubmit: (data: T) => void
  formGrid?: GridColumnNumbers
}

const DEFAULT_GRID: GridColumnNumbers = { narrow: 4, medium: 8, wide: 12 }

type ChildProps = {
  name?: string
  [key: string]: Value
}

export const Form = <T extends FieldValues>({
  defaultValues,
  children,
  onSubmit,
  formGrid = DEFAULT_GRID
}: FormProps<T>) => {
  const formMethods: UseFormReturn<T> = useForm<T>({
    defaultValues,
    mode: "onChange"
  })
  const { handleSubmit, reset } = formMethods
  const { showToast } = useToast()

  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues) // Reset the form with default values when they change
    }
  }, [defaultValues, reset])

  return (
    <>
      {/* The fields are narrower than the area they are in (as in zaken). */}
      <Grid className="grid-in-cell">
        <Grid.Cell span={formGrid} appearance="transparent">
          <form
            // The room between the fields, as in zaken-frontend.
            className="ams-gap-l"
            onSubmit={withExceptionCapturing(handleSubmit(onSubmit), () =>
              showToast({
                severity: "error",
                title: "Er ging iets mis",
                description:
                  "Het formulier is niet verstuurd. Probeer het opnieuw."
              })
            )}
          >
            {React.Children.map(children, (child, key) => {
              if (React.isValidElement<ChildProps>(child)) {
                // Add formMethods to all fields with the "name" prop
                if (child.props.name) {
                  return React.createElement(child.type, {
                    ...child.props,
                    key,
                    formMethods
                  })
                }
              }
              return child
            })}
          </form>
        </Grid.Cell>
      </Grid>
    </>
  )
}
