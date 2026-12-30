type CaseId = components["schemas"]["Case"]["id"]
type HoaId = components["schemas"]["HomeownerAssociation"]["id"]

/**
 * Hierarchical query key factory, one entry per resource exposed by app/api/hooks/*.
 *
 * Keys are structured so that invalidating a parent key also invalidates every
 * child key. Mutations invalidate as little as possible: only what shows the
 * changed data.
 */
export const queryKeys = {
  advisors: {
    list: () => ["advisors", "list"] as const,
    byCase: (caseId: CaseId) => ["advisors", "byCase", caseId] as const
  },

  bpmn: {
    modelNames: () => ["bpmn", "models"] as const,
    models: (modelName?: string) => ["bpmn", "models", modelName] as const,
    file: (modelName?: string, version?: string) =>
      ["bpmn", "models", modelName, "file", version] as const
  },

  caseStatuses: {
    list: () => ["caseStatuses", "list"] as const
  },

  districts: {
    list: () => ["districts", "list"] as const
  },

  externalApis: {
    bagPdokSuggest: (searchString?: string) =>
      ["externalApis", "pdok", "suggest", searchString] as const
  },

  fases: {
    list: () => ["fases", "list"] as const
  },

  hoas: {
    byBagId: (bagId?: string) => ["hoas", "byBagId", bagId] as const,
    communicationNotes: (hoaId: HoaId) =>
      ["hoas", hoaId, "communication-notes"] as const
  },

  neighborhoods: {
    list: () => ["neighborhoods", "list"] as const
  },

  tags: {
    list: () => ["tags", "list"] as const
  }
} as const
