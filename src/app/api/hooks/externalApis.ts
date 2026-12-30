import { useQuery } from "@tanstack/react-query"
import qs from "qs"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import type { GlobalErrorToast } from "app/api/queryClient"

// These are external APIs: never send the user's token (authenticated: false).

const PDOK_URL = "https://api.pdok.nl/bzk/locatieserver/search/v3_1"
const MUNICIPALITY_FILTER = "gemeentenaam:(amsterdam)"
const ADDRESS_FILTER = "AND (type:adres) AND (adrestype: hoofdadres)"
const DEFAULT_SORT = "score desc, weergavenaam asc"
const FIELD_LIST =
  "weergavenaam,adrestype,gemeentenaam,nummeraanduiding_id,adresseerbaarobject_id,straatnaam,huisnummer,huisletter,huisnummertoevoeging,postcode,woonplaatsnaam,centroide_ll,score"
const START = 0
// The most addresses a search returns.
export const BAG_PDOK_MAX_RESULTS = 25

// Helper function to construct query
const constructQuery = (searchString?: string): string =>
  qs.stringify(
    {
      q: searchString,
      fq: `${MUNICIPALITY_FILTER}${ADDRESS_FILTER}`,
      fl: FIELD_LIST,
      start: START.toString(),
      rows: BAG_PDOK_MAX_RESULTS.toString(),
      sort: DEFAULT_SORT
    },
    {
      addQueryPrefix: true
    }
  )

// The pdok /suggest endpoint is used to get the address details by search string
export const useBagPdok = (
  searchString?: string,
  /** False when the page itself says that the search failed. */
  { globalErrorToast = true }: { globalErrorToast?: GlobalErrorToast } = {}
) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.externalApis.bagPdokSuggest(searchString),
    queryFn: () =>
      fetch<BAGPdokResponse>(
        `${PDOK_URL}/suggest${constructQuery(searchString)}`,
        { authenticated: false }
      ),
    enabled: searchString !== undefined,
    meta: { globalErrorToast }
  })
}
