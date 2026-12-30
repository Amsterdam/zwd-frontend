export type ApiGroup = "address" | "bagPdok" | "cases" | "hoas" | "tasks"

export type Options = {
  keepUsingInvalidCache?: boolean
  lazy?: boolean
  isMockExtended?: boolean
}

export * from "./address"
export * from "./bagPdok"
export * from "./cases"
export * from "./hoa"
export * from "./tasks"
