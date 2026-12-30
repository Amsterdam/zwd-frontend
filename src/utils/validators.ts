export const validationEmail = {
  required: "Vul een e-mailadres in.",
  pattern: {
    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    message: "Dit is geen geldig e-mailadres."
  }
}

export const validationPhone = {
  required: "Vul een telefoonnummer in.",
  pattern: {
    value: /^(\+31|0031|0)[1-9][0-9]{8,9}$/,
    message: "Dit is geen geldig telefoonnummer."
  }
}

export const MAX_FILE_SIZE_MB = 100

/** The chosen file: the value of a file field is a FileList, or null. */
const getFile = (value: unknown) => (value as FileList | null)?.[0]

export const validateFileSize = (value: unknown) => {
  const file = getFile(value)
  return (
    !file ||
    file.size <= MAX_FILE_SIZE_MB * 1024 * 1024 ||
    `Kies een bestand van maximaal ${MAX_FILE_SIZE_MB} MB.`
  )
}

export const validateCsvFile = (value: unknown) => {
  const file = getFile(value)
  return (
    !file || file.name.toLowerCase().endsWith(".csv") || "Kies een CSV-bestand."
  )
}
