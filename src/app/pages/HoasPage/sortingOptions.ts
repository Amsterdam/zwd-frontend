import type { SortingOption } from "app/components"

const both = (label: string, dataIndex: string, up: string, down: string) => [
  { label: `${label} ${up}`, sorting: { dataIndex, order: "ASCEND" as const } },
  {
    label: `${label} ${down}`,
    sorting: { dataIndex, order: "DESCEND" as const }
  }
]

// Only what the API can sort on.
export const sortingOptions: SortingOption[] = [
  ...both("Statutaire naam", "name", "A-Z", "Z-A"),
  ...both(
    "Appartementen",
    "number_of_apartments",
    "weinig-veel",
    "veel-weinig"
  ),
  ...both(
    "Cursisten",
    "course_participant_count",
    "weinig-veel",
    "veel-weinig"
  ),
  ...both("Brieven", "letter_count", "weinig-veel", "veel-weinig"),
  ...both("Adviezen", "advice_cases_count", "weinig-veel", "veel-weinig"),
  ...both(
    "Activatieteam",
    "activationteam_cases_count",
    "weinig-veel",
    "veel-weinig"
  )
]

export default sortingOptions
