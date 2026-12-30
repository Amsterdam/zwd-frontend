type HoaId = components["schemas"]["HomeownerAssociation"]["id"]

/**
 * Hierarchical query key factory, one entry per resource exposed by app/api/hooks/*.
 *
 * Keys are structured so that invalidating a parent key also invalidates every
 * child key. Mutations invalidate as little as possible: only what shows the
 * changed data.
 */
export const queryKeys = {
  hoas: {
    communicationNotes: (hoaId: HoaId) =>
      ["hoas", hoaId, "communication-notes"] as const
  }
} as const
