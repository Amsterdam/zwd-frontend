import {
  ErrorMessage,
  LinkList,
  Paragraph
} from "@amsterdam/design-system-react"
import { useHref, useLinkClickHandler } from "react-router-dom"
import { useLinkState } from "app/routing/linkState"

export const MIN_SEARCH_LENGTH = 3

type SearchResult = { key: string; label: string; to: string }

type Props = {
  searchString: string
  results: SearchResult[]
  loading: boolean
  failed: boolean
  /** E.g. ["adres", "adressen"]. */
  noun: [string, string]
  /** When the search returns at most this many, of more that were found. */
  maxShown?: number
  /** How many were found, shown or not. */
  total?: number
}

const ResultLink: React.FC<SearchResult> = ({ label, to }) => {
  const href = useHref(to)
  // The current page goes along, for the next page's breadcrumbs.
  const onClick = useLinkClickHandler(to, { state: useLinkState() })

  return (
    <LinkList.Link href={href} onClick={onClick}>
      {label}
    </LinkList.Link>
  )
}

/** The results of a search as a list of links (as in zaken-frontend). */
export const SearchResultsList: React.FC<Props> = ({
  searchString,
  results,
  loading,
  failed,
  noun: [one, many],
  maxShown,
  total = 0
}) => {
  if (searchString.length < MIN_SEARCH_LENGTH) {
    return (
      <Paragraph>
        Voer minimaal {MIN_SEARCH_LENGTH} tekens in om te zoeken.
      </Paragraph>
    )
  }
  if (loading) return <Paragraph>Zoeken naar {many}...</Paragraph>
  if (failed) {
    return (
      <ErrorMessage role="alert">
        Zoeken is niet gelukt. Probeer het later opnieuw.
      </ErrorMessage>
    )
  }
  if (results.length === 0) return <Paragraph>Geen {many} gevonden.</Paragraph>

  return (
    <>
      <Paragraph>
        <strong>{results.length}</strong> {results.length === 1 ? one : many}{" "}
        gevonden voor “{searchString}”
        {maxShown !== undefined &&
          total > maxShown &&
          ` (maximaal ${maxShown} getoond)`}
      </Paragraph>
      <LinkList>
        {results.map(({ key, ...result }) => (
          <ResultLink key={key} {...result} />
        ))}
      </LinkList>
    </>
  )
}

export default SearchResultsList
