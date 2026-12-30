import slashSandwich from "@/routing/utils/slashSandwich"
import { env } from "@/config/env"

/**
 * Utility function to create an API URL
 */
export const makeApiUrl = (...paths: Array<number | string | undefined>) =>
  slashSandwich([env.VITE_API_URL, ...paths])
