import dayjs from "dayjs"

// Only ISO dates, optionally with a time. Other text must not reach dayjs: it falls back to
// new Date(), and Chrome then reads a date in free text such as "verzet naar 17 december".
const ISO_DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/

export const isValidDate = (dateString: string): boolean =>
  ISO_DATE_REGEX.test(dateString) && dayjs(dateString).isValid()

const DEFAULT_DATE_FORMAT = "DD-MM-YYYY"
const DEFAULT_DATE_FORMAT_TIME = "DD-MM-YYYY HH:mm"
const DEFAULT_TIME_FORMAT = "HH:mm"
export const ISO_DATE_FORMAT_TIME = "YYYY-MM-DD HH:mm"

export const formatDate = (
  dateString?: string,
  includeTime: boolean = false
): string =>
  dayjs(dateString).format(
    includeTime ? DEFAULT_DATE_FORMAT_TIME : DEFAULT_DATE_FORMAT
  )

export const formatTime = (dateString: string): string =>
  dayjs(dateString).format(DEFAULT_TIME_FORMAT)
