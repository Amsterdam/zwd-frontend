import React, { useMemo } from "react"
import { useParams } from "react-router-dom"
import { Form, FormActionButtons, SelectField } from "app/components"
import { useAdvisors, useUpdateAdvisor } from "app/api/hooks"
import type { GenericTaskFormData } from "../helpers/types"

type Props = {
  loading?: boolean
  closeModal: () => void
  submitForm: (variables: GenericTaskFormData) => void
  form: FormItem[]
}

export const AdvisorForm: React.FC<Props> = ({
  closeModal,
  submitForm,
  loading = false,
  form
}) => {
  const { caseId } = useParams()
  const caseIdNumber = Number(caseId)
  const { data } = useAdvisors(caseIdNumber)
  const { mutate: updateAdvisor, isPending } = useUpdateAdvisor(caseIdNumber)
  const formItem = form[0]

  const options: FormItem["options"] = useMemo(() => {
    if (!data) return []
    return data.map(({ id, name }) => ({
      value: id,
      label: name
    }))
  }, [data])

  const onSubmitAdvisor = (data: GenericTaskFormData) => {
    const advisorId = Number(data.form_add_advisor)
    updateAdvisor(
      { advisor: advisorId },
      {
        onSuccess: () =>
          submitForm({
            form_add_advisor: {
              value: options.find((option) => option.value === advisorId)?.label
            }
          })
      }
    )
  }

  return (
    <Form onSubmit={onSubmitAdvisor}>
      <SelectField
        name={formItem.name}
        label={formItem.label}
        options={options}
        validation={{ required: formItem.required }}
        hasDefaultOption
      />
      <FormActionButtons
        okText="Taak afronden"
        onCancel={closeModal}
        loading={loading || isPending}
        name="ACTION_BUTTONS"
      />
    </Form>
  )
}
