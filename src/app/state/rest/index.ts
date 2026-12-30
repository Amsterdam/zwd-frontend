export type ApiGroup = "cases" | "hoas" | "tasks"

export type Options = {
  keepUsingInvalidCache?: boolean
  lazy?: boolean
  isMockExtended?: boolean
}

export * from "./cases"
export * from "./hoa"
export * from "./tasks"
