import type { Options } from "."
import { makeApiUrl, useErrorHandler } from "./hooks/utils"
import useApiRequest from "./hooks/useApiRequest"
import stringifyQueryParams from "app/routing/utils/stringifyQueryParams"
import { cleanParamObject, getOrderingQueryParam } from "./utils"

// Only what the API can sort on (the fields of its serializer).
const SORTING_INDEX_MAPPING: Record<string, string> = {
  name: "name",
  number_of_apartments: "number_of_apartments",
  course_participant_count: "course_participant_count",
  letter_count: "letter_count",
  advice_cases_count: "advice_cases_count",
  activationteam_cases_count: "activationteam_cases_count"
}

/** The filters and sorting of the HOA overview (see useHoasFilters). */
export type HoasQuery = {
  district: string[]
  /** The ids of the fases. */
  fase: string[]
  isSmallHoa: string
  /** At least this many letters ("" for all). */
  letterCount: string
  neighborhood: string[]
  /** At least this many course participants ("" for all). */
  participantCount: string
  searchString: string
  sorting: TABLE.Sorting
  /** The ids of the tags: HOAs with one or more of them. */
  tag: string[]
}

/** The query parameters of the API for the HOA overview (and its Excel). */
export const getHoasQueryParams = (
  query: HoasQuery
): Record<string, Value> => ({
  search: query.searchString,
  district: query.district,
  is_small_hoa: query.isSmallHoa,
  course_participant_count: query.participantCount,
  letter_count: query.letterCount,
  neighborhood: query.neighborhood,
  fase: query.fase,
  tag: query.tag,
  ordering: getOrderingQueryParam(query.sorting, SORTING_INDEX_MAPPING)
})

export const useHomeownerAssociations = (
  query: HoasQuery & { pagination: TABLE.Pagination },
  options?: Options
) => {
  const handleError = useErrorHandler()
  const { pagination } = query

  const queryString = stringifyQueryParams(
    cleanParamObject({
      page: pagination.page ?? 1,
      page_size: pagination.pageSize ?? 25,
      ...getHoasQueryParams(query)
    })
  )

  return useApiRequest<
    components["schemas"]["PaginatedHomeownerAssociationList"]
  >({
    ...options,
    url: `${makeApiUrl("homeowner-association")}${queryString}`,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociation = (
  id?: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  // A PATCH changes only what HomeownerAssociationUpdate has.
  return useApiRequest<
    components["schemas"]["HomeownerAssociationDetail"],
    components["schemas"]["PatchedHomeownerAssociationUpdate"]
  >({
    ...options,
    url: `${makeApiUrl("homeowner-association", id)}`,
    lazy: id === undefined,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationCases = (
  id?: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["Case"][]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", id, "cases")}`,
    lazy: id === undefined,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationSubsidy = (
  id?: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["SubsidyItem"][]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", id, "subsidy")}`,
    lazy: id === undefined,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationSearch = (
  searchString?: string,
  options?: Options
) => {
  const handleError = useErrorHandler()
  const params = stringifyQueryParams({ hoa_name: searchString })
  return useApiRequest<HomeownerAssociationSearch[]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", "search")}${params}`,
    lazy: !searchString,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationContacts = (
  id?: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["Contact"][]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", id, "contacts")}`,
    lazy: id === undefined,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

type CreateOrUpdateHoaContactsPayload = {
  contacts: Array<
    Pick<
      components["schemas"]["Contact"],
      "fullname" | "email" | "phone" | "role"
    > &
      Partial<
        Pick<
          components["schemas"]["Contact"],
          "id" | "is_primary" | "course_date"
        >
      >
  >
}

export const useHomeownerAssociationContactsCreateOrUpdate = (
  hoaId: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<CreateOrUpdateHoaContactsPayload>({
    ...options,
    url: `${makeApiUrl("homeowner-association", hoaId, "contacts")}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationContactDelete = (
  hoaId: components["schemas"]["HomeownerAssociation"]["id"],
  contactId: components["schemas"]["Contact"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["Contact"]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", hoaId, "delete-contact", contactId)}`,
    lazy: true,
    groupName: "cases",
    handleError,
    isProtected: true
  })
}

export const useHomeownerAssociationApartments = (
  id?: components["schemas"]["HomeownerAssociation"]["id"],
  options?: Options
) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["Apartment"][]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", id, "apartments")}`,
    lazy: id === undefined,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useLetterImport = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["ImportResult"]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", "import-letters")}`,
    lazy: true,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}

export const useCourseParticipantImport = (options?: Options) => {
  const handleError = useErrorHandler()
  return useApiRequest<components["schemas"]["ImportResult"]>({
    ...options,
    url: `${makeApiUrl("homeowner-association", "import-course-participants")}`,
    lazy: true,
    groupName: "hoas",
    handleError,
    isProtected: true
  })
}
