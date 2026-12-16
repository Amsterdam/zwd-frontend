import { isAxiosError } from "axios"

/** Whether one of the errors of a request is a 404 from the API. */
export const isNotFoundError = (errors: readonly unknown[]) =>
  errors.some((error) => isAxiosError(error) && error.response?.status === 404)

export default isNotFoundError
