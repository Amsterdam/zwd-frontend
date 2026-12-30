import {
  BAG_PDOK_MAX_RESULTS,
  useBagPdok,
  useHomeownerAssociationSearch
} from "app/api/hooks"
import { MIN_SEARCH_LENGTH, SearchResultsList } from "./SearchResultsList"

type Props = {
  searchString: string
}

const isValid = (searchString: string) =>
  searchString.length >= MIN_SEARCH_LENGTH

export const AddressSearchResults: React.FC<Props> = ({ searchString }) => {
  const { data, isLoading, isError } = useBagPdok(
    isValid(searchString) ? searchString : undefined,
    { globalErrorToast: false }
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
      loading={isLoading}
      failed={isError}
      noun={["adres", "adressen"]}
      maxShown={BAG_PDOK_MAX_RESULTS}
      total={data?.response?.numFound}
    />
  )
}

export const HoaSearchResults: React.FC<Props> = ({ searchString }) => {
  const { data, isLoading, isError } = useHomeownerAssociationSearch(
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
      loading={isLoading}
      failed={isError}
      noun={["VvE", "VvE's"]}
    />
  )
}
