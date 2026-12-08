import type { TasksQuery } from "app/state/rest/tasks"
import { PAGE_SIZES } from "app/components/Filters/PageSizeFilter/PageSizeFilter"
import { createUrlFilters, type OverviewFilters } from "app/routing/urlFilters"

export type TasksFilters = TasksQuery & OverviewFilters

export const defaultTasksFilters: TasksFilters = {
  adviceType: "",
  advisor: [],
  applicationType: "",
  district: [],
  // "true": small HOAs, "false": large HOAs, "": all.
  isSmallHoa: "",
  neighborhood: [],
  pagination: { page: 1, pageSize: 25 },
  requestDateRangeAfter: "",
  requestDateRangeBefore: "",
  searchString: "",
  sorting: { dataIndex: "created", order: "DESCEND" },
  status: [],
  taskName: ""
}

const tasksUrlFilters = createUrlFilters<TasksFilters>({
  defaults: defaultTasksFilters,
  storageKey: "zwd.tasksFilters",
  pageSizes: PAGE_SIZES,
  textParams: {
    searchString: "zoekterm",
    taskName: "taak",
    adviceType: "adviestype",
    applicationType: "aanvraagtype"
  },
  dateParams: {
    requestDateRangeAfter: "aanvraagdatumNa",
    requestDateRangeBefore: "aanvraagdatumVoor"
  },
  listParams: {
    status: "status",
    district: "stadsdeel",
    neighborhood: "buurt",
    advisor: "adviseur"
  },
  choiceParams: {
    isSmallHoa: {
      param: "vveGrootte",
      values: { true: "klein", false: "groot" }
    }
  },
  // Only what the API can sort on (ordering_fields in zwd-backend).
  sortValues: {
    created: "aangemaakt",
    name: "taak",
    "case.homeowner_association.name": "vve"
  }
})

export const {
  parse: parseTasksFilters,
  serialize: serializeTasksFilters,
  hasActive: hasActiveTasksFilters,
  getLastSearch: getLastTasksSearch,
  setLastSearch: setLastTasksSearch,
  useFilters: useTasksFilters
} = tasksUrlFilters

export default useTasksFilters
