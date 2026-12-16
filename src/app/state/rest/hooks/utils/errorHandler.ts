import { useCallback } from "react"
import { AxiosError } from "axios"

/**
 * Default error handler:
 */
export const useErrorHandler = () =>
  useCallback((error: AxiosError) => console.error(error), [])
