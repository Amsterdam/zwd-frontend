import {
  ImportInstructions as LetterImportInstructions,
  ImportFormFields as LetterImportFormFields
} from "../types/LetterImport"
import { ImportInstructions as CourseParticipantImportInstructions } from "../types/CourseParticipantImport"

export type ImportType = "letters" | "course-participants"

/** The fields of all imports; an import only shows and sends its own. */
export type ImportFormData = {
  file: FileList | null
  date: string
  author_name: string
  description: string
}

export type ImportResultData = {
  counts?: Record<string, number>
  messages?: string[]
  warnings?: string[]
  errors?: Array<{
    row_number: number
    field?: string | null
    message: string
  }>
  failed_rows_data?: {
    headers: string[]
    rows: Record<string, string>[]
  }
}

export type ImportTypeConfig = {
  label: string
  labelShort: string
  value: ImportType
  InstructionsComponent: React.FC
  /** The fields besides the file. */
  FormFieldsComponent?: React.FC
  buildFormData: (data: ImportFormData, file: File) => FormData
}

type ImportTypeRegistry = {
  [K in ImportType]: ImportTypeConfig
}

export const importTypeRegistry: ImportTypeRegistry = {
  letters: {
    label: "Verzonden brieven",
    labelShort: "Brieven",
    value: "letters",
    InstructionsComponent: LetterImportInstructions,
    FormFieldsComponent: LetterImportFormFields,
    buildFormData: (data, file) => {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("date", data.date)
      formData.append("author_name", data.author_name)
      formData.append("description", data.description)
      return formData
    }
  },

  "course-participants": {
    label: "Cursusdeelnemers",
    labelShort: "Cursusdeelnemers",
    value: "course-participants",
    InstructionsComponent: CourseParticipantImportInstructions,
    buildFormData: (_data, file) => {
      const formData = new FormData()
      formData.append("file", file)
      return formData
    }
  }
}
