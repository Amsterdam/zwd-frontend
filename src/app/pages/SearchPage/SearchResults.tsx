import { useBagPdok, useHomeownerAssociationSearch } from "app/state/rest"
import { BAG_PDOK_MAX_RESULTS } from "app/state/rest/bagPdok"
import { MIN_SEARCH_LENGTH, SearchResultsList } from "./SearchResultsList"

type Props = {
  searchString: string
}

const isValid = (searchString: string) =>
  searchString.length >= MIN_SEARCH_LENGTH

export const AddressSearchResults: React.FC<Props> = ({ searchString }) => {
  const [data, { isBusy }] = useBagPdok(
    isValid(searchString) ? searchString : undefined
  )

  // Only addresses with a bagId.
  const results = (data?.response?.docs ?? [])
    .filter(({ adresseerbaarobject_id }) => adresseerbaarobject_id)
    .map(({ adresseerbaarobject_id, weergavenaam }) => ({
      key: adresseerbaarobject_id,
      label: weergavenaam,
      to: `/adres/${adresseerbaarobject_id}`
    }))

  return (
    <SearchResultsList
      searchString={searchString}
      results={results}
      loading={isBusy}
      noun={["adres", "adressen"]}
      maxShown={BAG_PDOK_MAX_RESULTS}
      total={data?.response?.numFound}
    />
  )
}

export const HoaSearchResults: React.FC<Props> = ({ searchString }) => {
  const [data, { isBusy }] = useHomeownerAssociationSearch(
    isValid(searchString) ? searchString : undefined
  )

  const results = (data ?? []).map(
    ({ votIdentificatie, brkVveStatutaireNaam }) => ({
      key: votIdentificatie,
      label: brkVveStatutaireNaam,
      to: `/adres/${votIdentificatie}`
    })
  )

  return (
    <SearchResultsList
      searchString={searchString}
      results={results}
      loading={isBusy}
      noun={["VvE", "VvE's"]}
    />
  )
}
