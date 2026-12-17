export type Payload = {
  [key: string]: Value
}

export type ActionType = {
  type: string
  payload: Payload
}

// The filters, sorting and page of the overviews are in the URL (see
// createUrlFilters). What is left: the column settings.
export type StateType = {
  cases: {
    columnsVisible: string[]
    updateContextCases: (payload: Payload) => void
  }
  hoas: {
    columnsVisible: string[]
    updateContextHoas: (payload: Payload) => void
  }
  tasks: {
    columnsVisible: string[]
    updateContextTasks: (payload: Payload) => void
  }
}
