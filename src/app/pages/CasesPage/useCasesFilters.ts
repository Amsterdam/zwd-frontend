import type { CasesQuery } from "app/state/rest/cases"
import { PAGE_SIZES } from "app/components/Filters/PageSizeFilter/PageSizeFilter"
import { createUrlFilters, type OverviewFilters } from "app/routing/urlFilters"

export type CasesFilters = CasesQuery & OverviewFilters

export const defaultCasesFilters: CasesFilters = {
  adviceType: "",
  advisor: [],
  applicationType: "",
  caseCloseReason: [],
  district: [],
  endDateRangeAfter: "",
  endDateRangeBefore: "",
  // "false": open cases, "true": closed cases, "": all cases.
  isClosedFilter: "false",
  // "true": small HOAs, "false": large HOAs, "": all.
  isSmallHoa: "",
  neighborhood: [],
  pagination: { page: 1, pageSize: 25 },
  requestDateRangeAfter: "",
  requestDateRangeBefore: "",
  searchString: "",
  sorting: { dataIndex: "request_date", order: "DESCEND" },
  status: []
}

const casesUrlFilters = createUrlFilters<CasesFilters>({
  defaults: defaultCasesFilters,
  storageKey: "zwd.casesFilters",
  pageSizes: PAGE_SIZES,
  textParams: {
    searchString: "zoekterm",
    adviceType: "adviestype",
    applicationType: "aanvraagtype"
  },
  dateParams: {
    requestDateRangeAfter: "aanvraagdatumNa",
    requestDateRangeBefore: "aanvraagdatumVoor",
    endDateRangeAfter: "einddatumNa",
    endDateRangeBefore: "einddatumVoor"
  },
  listParams: {
    status: "status",
    district: "stadsdeel",
    neighborhood: "buurt",
    advisor: "adviseur",
    caseCloseReason: "afsluitreden"
  },
  choiceParams: {
    isClosedFilter: {
      param: "toon",
      values: { false: "open", true: "gesloten", "": "alle" }
    },
    isSmallHoa: {
      param: "vveGrootte",
      values: { true: "klein", false: "groot" }
    }
  },
  // Only what the API can sort on (ordering_fields in zwd-backend).
  sortValues: {
    request_date: "aanvraagdatum",
    updated: "gewijzigd",
    "homeowner_association.name": "vve",
    status: "status",
    id: "id",
    legacy_id: "excelId"
  }
})

export const {
  parse: parseCasesFilters,
  serialize: serializeCasesFilters,
  hasActive: hasActiveCasesFilters,
  getLastSearch: getLastCasesSearch,
  setLastSearch: setLastCasesSearch,
  useFilters: useCasesFilters
} = casesUrlFilters

export default useCasesFilters
