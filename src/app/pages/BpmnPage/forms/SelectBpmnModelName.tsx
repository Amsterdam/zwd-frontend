// SelectBpmnModelName.tsx
import { useBpmnModelNames } from "app/api/hooks"
import { Field, Label, Select } from "@amsterdam/design-system-react"
import { formatWorkflowType } from "app/utils"

type Props = {
  value?: string
  onSelect: (value: string) => void
}

export const SelectBpmnModelName: React.FC<Props> = ({ value, onSelect }) => {
  const { data: modelNames, isLoading } = useBpmnModelNames()
  const names = modelNames ?? []

  return (
    <Field>
      <Label htmlFor="bpmn-model">Naam</Label>
      <Select
        id="bpmn-model"
        value={value ?? ""}
        // While the options load, the field keeps its place.
        disabled={isLoading}
        onChange={(e) => onSelect(e.target.value)}
      >
        <Select.Option key="placeholder" value="">
          {isLoading ? "Laden..." : "Selecteer naam"}
        </Select.Option>
        {names.map((name) => (
          <Select.Option key={name} value={name}>
            {formatWorkflowType(name)}
          </Select.Option>
        ))}
      </Select>
    </Field>
  )
}

export default SelectBpmnModelName
