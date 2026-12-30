import { useMemo, useState } from "react"

/** Only what differs from the default: true is switched on, false is off. */
type Changes = Record<string, boolean>

export type VisibleColumns = {
  columnsVisible: string[]
  /** Whether nothing differs from the default. */
  isDefault: boolean
  toggleColumn: (dataIndex: string, visible: boolean) => void
  resetColumns: () => void
}

const readChanges = (storageKey: string): Changes => {
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(storageKey) ?? "{}"
    )
    if (typeof value !== "object" || value === null) return {}
    return Object.fromEntries(
      Object.entries(value).filter(
        ([, visible]) => typeof visible === "boolean"
      )
    ) as Changes
  } catch {
    return {}
  }
}

const writeChanges = (storageKey: string, changes: Changes) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(changes))
  } catch {
    // Without storage the choice is gone after leaving the page.
  }
}

/**
 * The columns you see in an overview, kept in localStorage. Only the changes to
 * the default are stored: a default column that is added later is shown to
 * everyone, also to who changed something else.
 */
export const useVisibleColumns = (
  storageKey: string,
  defaultColumns: string[]
): VisibleColumns => {
  const [changes, setChanges] = useState(() => readChanges(storageKey))

  const update = (newChanges: Changes) => {
    setChanges(newChanges)
    writeChanges(storageKey, newChanges)
  }

  // The same array until the choice changes, for the useMemo of the pages.
  const columnsVisible = useMemo(
    () => [
      ...defaultColumns.filter((column) => changes[column] !== false),
      ...Object.keys(changes).filter(
        (column) => changes[column] && !defaultColumns.includes(column)
      )
    ],
    [changes, defaultColumns]
  )

  return {
    columnsVisible,
    isDefault: Object.keys(changes).length === 0,
    toggleColumn: (dataIndex, visible) => {
      const newChanges = { ...changes, [dataIndex]: visible }
      if (defaultColumns.includes(dataIndex) === visible) {
        delete newChanges[dataIndex]
      }
      update(newChanges)
    },
    resetColumns: () => update({})
  }
}
