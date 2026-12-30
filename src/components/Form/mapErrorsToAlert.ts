import type { FieldErrors } from "react-hook-form"
import type { ErrorLink } from "@amsterdam/design-system-react"

/** An error of one field (not the errors of the fields below a name). */
const isFieldError = (error: object): error is { message?: unknown } =>
  "type" in error && typeof error.type === "string"

/**
 * What is wrong in a form, per field, with a link to that field: the `errors`
 * of InvalidFormAlert (from zaken-frontend). Also for the fields of a list
 * ("contacts.0.fullname").
 *
 * Not mapErrorsToAlert of @amsterdam/ee-ads-rhf: that one also finds elements
 * outside the form, like <meta name="description">.
 */
export const mapErrorsToAlert = (errors: FieldErrors, path = ""): ErrorLink[] =>
  Object.entries(errors).flatMap(([key, error]) => {
    if (typeof error !== "object" || error === null) return []
    const name = path ? `${path}.${key}` : key
    if (!isFieldError(error)) {
      return mapErrorsToAlert(error as FieldErrors, name)
    }
    const field = document.querySelector(`form [name="${CSS.escape(name)}"]`)
    return [{ id: `#${field?.id ?? ""}`, label: String(error.message ?? "") }]
  })
