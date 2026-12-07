import { Field, Label, Select } from "@amsterdam/design-system-react"

type Props = {
  /** The versions, the newest first. */
  versions: string[]
  loading: boolean
  value?: string
  onSelect: (version: string) => void
}

export const SelectBpmnModel: React.FC<Props> = ({
  versions,
  loading,
  value,
  onSelect
}) => (
  <Field>
    <Label htmlFor="bpmn-version">Versie</Label>
    <Select
      id="bpmn-version"
      value={value ?? ""}
      // While the options load, the field keeps its place.
      disabled={loading}
      onChange={(e) => onSelect(e.target.value)}
    >
      {loading && <Select.Option value="">Laden...</Select.Option>}
      {versions.map((version) => (
        <Select.Option key={version} value={version}>
          {version}
        </Select.Option>
      ))}
    </Select>
  </Field>
)

export default SelectBpmnModel
