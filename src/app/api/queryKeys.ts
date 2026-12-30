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

  caseCloseReasons: {
    list: () => ["caseCloseReasons", "list"] as const
  },

  cases: {
    listAll: ["cases", "list"] as const,
    list: (params: Record<string, unknown>) =>
      ["cases", "list", params] as const,
    detail: (caseId?: CaseId) => ["cases", caseId] as const,
    documents: (caseId: CaseId) => ["cases", caseId, "documents"] as const,
    events: (caseId: CaseId) => ["cases", caseId, "events"] as const,
    processes: (caseId: CaseId) => ["cases", caseId, "processes"] as const,
    workflowInstances: (caseId: CaseId) =>
      ["cases", caseId, "workflow-instances"] as const,
    workflows: (caseId: CaseId) => ["cases", caseId, "workflows"] as const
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
    all: ["hoas"] as const,
    listAll: ["hoas", "list"] as const,
    list: (params: Record<string, unknown>) =>
      ["hoas", "list", params] as const,
    search: (searchString?: string) =>
      ["hoas", "search", searchString] as const,
    byBagIdAll: ["hoas", "byBagId"] as const,
    byBagId: (bagId?: string) => ["hoas", "byBagId", bagId] as const,
    detail: (hoaId?: HoaId) => ["hoas", hoaId] as const,
    apartments: (hoaId?: HoaId) => ["hoas", hoaId, "apartments"] as const,
    cases: (hoaId?: HoaId) => ["hoas", hoaId, "cases"] as const,
    contacts: (hoaId?: HoaId) => ["hoas", hoaId, "contacts"] as const,
    subsidy: (hoaId?: HoaId) => ["hoas", hoaId, "subsidy"] as const,
    communicationNotes: (hoaId: HoaId) =>
      ["hoas", hoaId, "communication-notes"] as const
  },

  neighborhoods: {
    list: () => ["neighborhoods", "list"] as const
  },

  tags: {
    list: () => ["tags", "list"] as const
  },

  tasks: {
    all: ["tasks"] as const,
    list: (params: Record<string, unknown>) =>
      ["tasks", "list", params] as const,
    names: () => ["tasks", "names"] as const
  }
} as const
