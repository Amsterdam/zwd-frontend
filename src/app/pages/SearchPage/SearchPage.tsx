import { useEffect, useMemo, useState } from "react"
import debounce from "lodash.debounce"
import {
  Column,
  Grid,
  Label,
  Row,
  SearchField,
  Switch
} from "@amsterdam/design-system-react"
import { PageHeading } from "app/components"
import { useURLState } from "app/hooks"
import { AddressSearchResults, HoaSearchResults } from "./SearchResults"

const DELAY = 750
const SWITCH_ID = "zoek-op-vve-naam"

export const SearchPage: React.FC = () => {
  // Dutch names in the URL, like the paths and the overviews.
  const [searchString, setSearchString] = useURLState("zoekterm", "")
  const [debouncedSearchString, setDebouncedSearchString] =
    useState<string>(searchString)
  // "vve" for a search on the name of a HOA; addresses by default.
  const [searchOn, setSearchOn] = useURLState("zoekOp", "")

  const debouncedSetValue = useMemo(
    () =>
      debounce(
        (value: string) => setDebouncedSearchString(value.trim()),
        DELAY
      ),
    []
  )

  // A search that is still waiting must not come back after the page is gone.
  useEffect(() => () => debouncedSetValue.cancel(), [debouncedSetValue])

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setSearchString(value)
    debouncedSetValue(value)
  }

  // Enter searches at once.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    debouncedSetValue.flush()
  }

  const isSearchVve = searchOn === "vve"
  const label = isSearchVve ? "VvE zoeken" : "Adres zoeken"
  const placeholder = isSearchVve
    ? "Zoek op VvE naam"
    : "Zoek op postcode of straat"

  return (
    <>
      <PageHeading label={label} />
      <Grid.Cell span="all">
        <Column gap="large">
          <Row wrap gap="large" alignVertical="center">
            <SearchField
              onSubmit={onSubmit}
              // As wide as in zaken-frontend; narrower on a small screen.
              style={{ flex: "1 1 30rem", maxWidth: 600 }}
            >
              <SearchField.Input
                // Describes the field for screen readers.
                label={placeholder}
                placeholder={placeholder}
                name="search-box"
                onChange={onChange}
                value={searchString}
                autoFocus
              />
              <SearchField.Button />
            </SearchField>
            <Row gap="small" alignVertical="center">
              <Switch
                id={SWITCH_ID}
                checked={isSearchVve}
                onChange={(event) =>
                  setSearchOn(event.target.checked ? "vve" : "")
                }
              />
              <Label htmlFor={SWITCH_ID}>Zoek op VvE naam</Label>
            </Row>
          </Row>
          {isSearchVve ? (
            <HoaSearchResults searchString={debouncedSearchString} />
          ) : (
            <AddressSearchResults searchString={debouncedSearchString} />
          )}
        </Column>
      </Grid.Cell>
    </>
  )
}

export default SearchPage
