import { SelectInput } from "@amsterdam/ee-ads-rhf"

type Props = {
  /** For the Label (htmlFor) of the field. */
  id?: string
  options: Option[]
  onChange: (value: string[]) => void
  value: string[]
  placeholder?: string
  autoFocus?: boolean
  /** "top" for a field at the end of a page, where the menu has no room below. */
  menuPlacement?: "top" | "bottom"
  /** Whether the menu closes after each choice. */
  closeMenuOnSelect?: boolean
}

/**
 * A field with several choices: the searchable multiselect (react-select) of
 * @amsterdam/ee-ads-rhf, as in zaken-frontend.
 */
export const MultiSelectField = ({
  id,
  options,
  onChange,
  value,
  placeholder = "Selecteer...",
  autoFocus,
  menuPlacement = "bottom",
  closeMenuOnSelect = true
}: Props) => {
  // SelectInput only takes texts as values.
  const textOptions = options.map((option) => ({
    ...option,
    value: String(option.value)
  }))

  return (
    <SelectInput<true>
      isMulti
      id={id}
      autoFocus={autoFocus}
      menuPlacement={menuPlacement}
      closeMenuOnSelect={closeMenuOnSelect}
      // On a touch screen the field loses its focus after a choice by default,
      // which closes the menu as well.
      blurInputOnSelect={closeMenuOnSelect ? undefined : false}
      options={textOptions}
      value={textOptions.filter((option) => value.includes(option.value))}
      onChange={(selected) =>
        onChange(
          Array.isArray(selected) ? selected.map((option) => option.value) : []
        )
      }
      placeholder={placeholder}
    />
  )
}
