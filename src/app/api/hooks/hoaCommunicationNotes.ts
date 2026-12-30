import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useApiFetch } from "app/api/useApiFetch"
import { queryKeys } from "app/api/queryKeys"
import { makeApiUrl } from "app/state/rest/hooks/utils"

type HoaId = components["schemas"]["HomeownerAssociation"]["id"]
type CommunicationNote =
  components["schemas"]["HomeownerAssociationCommunicationNote"]
type CreatePayload = Omit<
  components["schemas"]["HomeownerAssociationCommunicationNoteCreate"],
  "id"
>
type UpdatePayload =
  components["schemas"]["PatchedHomeownerAssociationCommunicationNoteUpdate"]

export const useCommunicationNotes = (hoaId: HoaId) => {
  const fetch = useApiFetch()

  return useQuery({
    queryKey: queryKeys.hoas.communicationNotes(hoaId),
    queryFn: () =>
      fetch<CommunicationNote[]>(
        makeApiUrl("homeowner-association", hoaId, "communication-notes")
      )
  })
}

/**
 * Refetches the notes of a HOA. Not awaited by the mutations: the mutation is
 * done before the refetch, so the callbacks of `mutate` still run when the row
 * of a deleted note (and its component) disappears.
 */
const useInvalidateCommunicationNotes = (hoaId: HoaId) => {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.hoas.communicationNotes(hoaId)
    })
  }
}

export const useCreateCommunicationNote = (hoaId: HoaId) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCommunicationNotes(hoaId)

  return useMutation({
    mutationFn: (data: CreatePayload) =>
      fetch<CommunicationNote>(
        makeApiUrl("homeowner-association", hoaId, "communication-notes"),
        { method: "POST", data }
      ),
    onSuccess
  })
}

export const useUpdateCommunicationNote = (
  hoaId: HoaId,
  noteId: CommunicationNote["id"]
) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCommunicationNotes(hoaId)

  return useMutation({
    mutationFn: (data: UpdatePayload) =>
      fetch<CommunicationNote>(
        makeApiUrl(
          "homeowner-association",
          hoaId,
          "communication-notes",
          noteId
        ),
        { method: "PATCH", data }
      ),
    onSuccess
  })
}

export const useDeleteCommunicationNote = (
  hoaId: HoaId,
  noteId: CommunicationNote["id"]
) => {
  const fetch = useApiFetch()
  const onSuccess = useInvalidateCommunicationNotes(hoaId)

  return useMutation({
    mutationFn: () =>
      fetch<null>(
        makeApiUrl(
          "homeowner-association",
          hoaId,
          "communication-notes",
          noteId
        ),
        { method: "DELETE" }
      ),
    onSuccess
  })
}
