import type { HoasQuery } from "app/state/rest/hoa"
import { PAGE_SIZES } from "app/components/Filters/PageSizeFilter/PageSizeFilter"
import { createUrlFilters, type OverviewFilters } from "app/routing/urlFilters"

export type HoasFilters = HoasQuery & OverviewFilters

export const defaultHoasFilters: HoasFilters = {
  district: [],
  fase: [],
  // "true": small HOAs, "false": large HOAs, "": all.
  isSmallHoa: "",
  letterCount: "",
  neighborhood: [],
  pagination: { page: 1, pageSize: 25 },
  participantCount: "",
  searchString: "",
  // Without an order a HOA could show on two pages, or on none.
  sorting: { dataIndex: "name", order: "ASCEND" },
  tag: []
}

const counts = { "1": "1", "2": "2" }

const hoasUrlFilters = createUrlFilters<HoasFilters>({
  defaults: defaultHoasFilters,
  storageKey: "zwd.hoasFilters",
  pageSizes: PAGE_SIZES,
  textParams: { searchString: "zoekterm" },
  listParams: {
    district: "stadsdeel",
    neighborhood: "buurt",
    fase: "fase",
    tag: "tag"
  },
  choiceParams: {
    isSmallHoa: {
      param: "vveGrootte",
      values: { true: "klein", false: "groot" }
    },
    participantCount: { param: "minCursisten", values: counts },
    letterCount: { param: "minBrieven", values: counts }
  },
  // Only what the API can sort on.
  sortValues: {
    name: "naam",
    number_of_apartments: "appartementen",
    course_participant_count: "cursisten",
    letter_count: "brieven",
    advice_cases_count: "advies",
    activationteam_cases_count: "activatieteam"
  }
})

export const {
  parse: parseHoasFilters,
  serialize: serializeHoasFilters,
  hasActive: hasActiveHoasFilters,
  getLastSearch: getLastHoasSearch,
  setLastSearch: setLastHoasSearch,
  useFilters: useHoasFilters
} = hoasUrlFilters

export default useHoasFilters
