import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useApiFetch } from "@/api/useApiFetch"
import { queryKeys } from "@/api/queryKeys"
import type { GlobalErrorToast } from "@/api/queryClient"
import stringifyQueryParams from "@/routing/utils/stringifyQueryParams"
import { makeApiUrl } from "@/api/utils/makeApiUrl"
import { cleanParamObject } from "@/api/utils/cleanParamObject"
import { getOrderingQueryParam } from "@/api/utils/getOrderingQueryParam"

type HoaId = components["schemas"]["HomeownerAssociation"]["id"]
type Contact = components["schemas"]["Contact"]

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
  query: HoasQuery & { pagination: TABLE.Pagination }
) => {
  const fetch = useApiFetch()
  const { pagination } = query
  const params = cleanParamObject({
    page: pagination.page ?? 1,
    page_size: pagination.pageSize ?? 25,
    ...getHoasQueryParams(query)
  })

  return useQuery({
    queryKey: queryKeys.hoas.list(params),
    queryFn: () =>
      fetch<components["schemas"]["PaginatedHomeownerAssociationList"]>(
        `${makeApiUrl("homeowner-association")}${stringifyQueryParams(params)}`
      )
  })
}

export const useHomeownerAssociation = (
  id?: HoaId,
  { globalErrorToast = true }: { globalErrorToast?: GlobalErrorToast } = {}
) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.detail(id),
    queryFn: () =>
      fetch<components["schemas"]["HomeownerAssociationDetail"]>(
        makeApiUrl("homeowner-association", id)
      ),
    enabled: id !== undefined,
    meta: { globalErrorToast }
  })
}

/**
 * Refetches what shows the details of a HOA: the HOA itself (by its id and by
 * an address) and the overview. The result is done when the HOA itself is
 * fetched again.
 */
const useInvalidateHoa = (id: HoaId) => {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.hoas.listAll })
    void queryClient.invalidateQueries({ queryKey: queryKeys.hoas.byBagIdAll })
    return queryClient.invalidateQueries({
      queryKey: queryKeys.hoas.detail(id),
      // Not what is below it (its cases, contacts, ...).
      exact: true
    })
  }
}

/** Changes the fase, the tags, the KVK number or the annotation of a HOA. */
export const useUpdateHomeownerAssociation = (id: HoaId) => {
  const fetch = useApiFetch()
  const invalidateHoa = useInvalidateHoa(id)

  return useMutation({
    mutationFn: (
      data: components["schemas"]["PatchedHomeownerAssociationUpdate"]
    ) =>
      fetch<unknown>(makeApiUrl("homeowner-association", id), {
        method: "PATCH",
        data
      }),
    // Awaited: otherwise the old value shows for a moment after saving.
    onSuccess: () => invalidateHoa()
  })
}

export const useHomeownerAssociationCases = (id?: HoaId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.cases(id),
    queryFn: () =>
      fetch<components["schemas"]["Case"][]>(
        makeApiUrl("homeowner-association", id, "cases")
      ),
    enabled: id !== undefined
  })
}

export const useHomeownerAssociationSubsidy = (id?: HoaId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.subsidy(id),
    queryFn: () =>
      fetch<components["schemas"]["SubsidyItem"][]>(
        makeApiUrl("homeowner-association", id, "subsidy")
      ),
    enabled: id !== undefined
  })
}

export const useHomeownerAssociationApartments = (id?: HoaId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.apartments(id),
    queryFn: () =>
      fetch<components["schemas"]["Apartment"][]>(
        makeApiUrl("homeowner-association", id, "apartments")
      ),
    enabled: id !== undefined
  })
}

export const useHomeownerAssociationContacts = (id?: HoaId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.contacts(id),
    queryFn: () =>
      fetch<components["schemas"]["Contact"][]>(
        makeApiUrl("homeowner-association", id, "contacts")
      ),
    enabled: id !== undefined
  })
}

/** Searches HOAs by name. */
export const useHomeownerAssociationSearch = (searchString?: string) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.search(searchString),
    queryFn: () =>
      fetch<HomeownerAssociationSearch[]>(
        `${makeApiUrl("homeowner-association", "search")}${stringifyQueryParams({ hoa_name: searchString })}`
      ),
    enabled: !!searchString,
    // The search page says itself that it failed.
    meta: { globalErrorToast: false }
  })
}

/**
 * Refetches the contacts of a HOA, and the HOA: that has them too (for the PDF
 * of a case), with the number of course participants. Not awaited: see
 * useInvalidateCommunicationNotes.
 */
const useInvalidateContacts = (hoaId: HoaId) => {
  const queryClient = useQueryClient()
  const invalidateHoa = useInvalidateHoa(hoaId)

  return () => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.hoas.contacts(hoaId)
    })
    void invalidateHoa()
  }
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

/** Adds contacts, or changes them when they have an id. */
export const useCreateOrUpdateContacts = (hoaId: HoaId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateContacts(hoaId)

  return useMutation({
    mutationFn: (data: CreateOrUpdateHoaContactsPayload) =>
      fetch<unknown>(makeApiUrl("homeowner-association", hoaId, "contacts"), {
        method: "POST",
        data
      }),
    onSuccess
  })
}

export const useDeleteContact = (hoaId: HoaId, contactId: Contact["id"]) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateContacts(hoaId)

  return useMutation({
    mutationFn: () =>
      fetch<null>(
        makeApiUrl("homeowner-association", hoaId, "delete-contact", contactId),
        { method: "DELETE" }
      ),
    onSuccess
  })
}

/** Imports the letters that were sent to HOAs. */
export const useLetterImport = () => {
  const fetch = useApiFetch()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (formData: FormData) =>
      fetch<components["schemas"]["ImportResult"]>(
        makeApiUrl("homeowner-association", "import-letters"),
        { method: "POST", formData }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.hoas.all })
    },
    // The import page says itself that it failed.
    meta: { globalErrorToast: false }
  })
}

/** Imports course participants: contacts of HOAs. */
export const useCourseParticipantImport = () => {
  const fetch = useApiFetch()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (formData: FormData) =>
      fetch<components["schemas"]["ImportResult"]>(
        makeApiUrl("homeowner-association", "import-course-participants"),
        { method: "POST", formData }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.hoas.all })
    },
    // The import page says itself that it failed.
    meta: { globalErrorToast: false }
  })
}
