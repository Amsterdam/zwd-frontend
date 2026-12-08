import { Field, Label, SearchField } from "@amsterdam/design-system-react"
import { useEffect, useState } from "react"
import styles from "../filters.module.css"

type Props = {
  onSearch: (value: string) => void
  placeholder?: string
  value: string
}

export const Search: React.FC<Props> = ({ onSearch, placeholder, value }) => {
  const [inputValue, setInputValue] = useState(value)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSearch(inputValue)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget.value
    setInputValue(input)
    if (!input) {
      onSearch("")
    }
  }

  useEffect(() => {
    setInputValue(value)
  }, [value])

  return (
    <Field className={styles.search}>
      <Label htmlFor="search-box">Zoeken</Label>
      <SearchField onSubmit={onSubmit}>
        <SearchField.Input
          placeholder={placeholder}
          id="search-box"
          name="search-box"
          value={inputValue}
          onChange={onChange}
        />
        <SearchField.Button />
      </SearchField>
    </Field>
  )
}

export default Search
