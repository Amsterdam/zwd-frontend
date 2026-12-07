import { useContext } from "react"
import { Button, Field, Row } from "@amsterdam/design-system-react"
import { FilterIcon } from "@amsterdam/design-system-react-icons"
import { ContextValues } from "app/state/context/ValueProvider"
import {
  Search,
  PageSizeFilter,
  StatusFilter,
  TaskNameFilter,
  DistrictFilter,
  NeighborhoodFilter,
  ResetFiltersButton,
  ApplicationTypeFilter,
  AdviceTypeFilter,
  AdvisorFilter,
  BooleanStatusFilter,
  DateFilter,
  ColumnSettings
} from "app/components"

const TASKS = "tasks"

export const TasksFilters = () => {
  const {
    requestDateRangeAfter,
    requestDateRangeBefore,
    isSmallHoa,
    pagination,
    showAllFilters,
    updateContextTasks,
    advisor,
    adviceType,
    applicationType,
    district,
    neighborhood,
    searchString,
    status
  } = useContext(ContextValues)[TASKS]

  const onChangeFilter = (key: string, item: string | boolean | string[]) => {
    const tasksContextItem = {
      [key]: item,
      pagination: {
        ...pagination,
        page: 1
      }
    }
    updateContextTasks(tasksContextItem)
  }

  const onChangePageSize = (pageSize: string) => {
    updateContextTasks({
      pagination: {
        ...pagination,
        pageSize: parseInt(pageSize),
        page: 1
      }
    })
  }

  return (
    <Row wrap>
      <Search
        value={searchString}
        onSearch={(value: string) => onChangeFilter("searchString", value)}
        placeholder="Zoek op zaak ID of statutaire naam"
      />
      <PageSizeFilter
        value={pagination.pageSize}
        onChangePageSize={onChangePageSize}
      />
      <TaskNameFilter
        onChangeFilter={(value: string) => onChangeFilter("taskName", value)}
      />
      <StatusFilter
        value={status}
        onChangeFilter={(value: string[]) => onChangeFilter("status", value)}
      />
      <DistrictFilter
        value={district}
        onChangeFilter={(value: string[]) => onChangeFilter("district", value)}
      />
      {showAllFilters ? (
        <>
          <NeighborhoodFilter
            value={neighborhood}
            onChangeFilter={(value: string[]) =>
              onChangeFilter("neighborhood", value)
            }
          />
          <ApplicationTypeFilter
            value={applicationType}
            onChangeFilter={(value: string) =>
              onChangeFilter("applicationType", value)
            }
          />
          <AdviceTypeFilter
            value={adviceType}
            onChangeFilter={(value: string) =>
              onChangeFilter("adviceType", value)
            }
          />
          <AdvisorFilter
            value={advisor}
            onChangeFilter={(value: string[]) =>
              onChangeFilter("advisor", value)
            }
          />
          <BooleanStatusFilter
            label="VvE grootte"
            allLabel="Alle VvE's"
            trueLabel="Kleine VvE's"
            falseLabel="Grote VvE's"
            onChangeFilter={(value: string) =>
              onChangeFilter("isSmallHoa", value)
            }
            value={isSmallHoa}
          />
          <DateFilter
            value={requestDateRangeAfter}
            label="Aanvraagdatum na"
            onChangeFilter={(value: string) =>
              onChangeFilter("requestDateRangeAfter", value)
            }
          />
          <DateFilter
            value={requestDateRangeBefore}
            label="Aanvraagdatum voor"
            onChangeFilter={(value: string) =>
              onChangeFilter("requestDateRangeBefore", value)
            }
          />
        </>
      ) : (
        <Field className="align-bottom">
          <Button
            id="filter-button"
            icon={FilterIcon}
            iconBefore
            onClick={() => onChangeFilter("showAllFilters", true)}
          >
            Alle filters
          </Button>
        </Field>
      )}

      <ResetFiltersButton contextName={TASKS} />

      <Field className="align-bottom">
        <ColumnSettings contextName={TASKS} />
      </Field>
    </Row>
  )
}

export default TasksFilters
