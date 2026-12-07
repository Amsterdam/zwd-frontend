import { useMemo } from "react"
import { Button, Column } from "@amsterdam/design-system-react"
import { PlusIcon } from "@amsterdam/design-system-react-icons"
import { useNavigate } from "react-router-dom"
import { ColumnType, LinkButton, Table } from "app/components"
import { useHomeownerAssociationCases } from "app/state/rest"
import { useNavigateWithModifier } from "app/hooks"
import { useLinkState } from "app/routing/linkState"
import { formatDate } from "app/utils"
import TabSectionHeading from "./TabSectionHeading"

type Case = components["schemas"]["Case"]

type Props = {
  hoaId: components["schemas"]["HomeownerAssociation"]["id"]
}

const CLOSED_STATUSES = new Set<string>(["Afgesloten", "Gearchiveerd"])

const isClosed = (caseItem: Case) => CLOSED_STATUSES.has(caseItem.status)

const columns: ColumnType<Case>[] = [
  {
    header: "ID",
    dataIndex: "prefixed_dossier_id"
  },
  {
    header: "Status",
    dataIndex: "status"
  },
  {
    header: "Aanvraagdatum",
    dataIndex: "request_date",
    render: (text) => formatDate(text)
  },
  {
    header: "Laatst gewijzigd",
    dataIndex: "updated",
    render: (text) => formatDate(text)
  },
  {
    header: "Einddatum zaak",
    dataIndex: "end_date",
    render: (text) => formatDate(text)
  },
  {
    header: "",
    dataIndex: "id",
    width: 110,
    render: (id) => (
      <LinkButton label="Zaakdetails" to={`/zaken/${id}`} onClick={() => {}} />
    )
  }
]

const openColumns = columns.filter((column) => column.dataIndex !== "end_date")
const closedColumns = columns.filter((column) => column.dataIndex !== "updated")

export const HoaCases: React.FC<Props> = ({ hoaId }) => {
  const [cases, { isBusy }] = useHomeownerAssociationCases(hoaId)
  const navigate = useNavigate()
  const linkState = useLinkState()
  const navigateWithModifier = useNavigateWithModifier()

  const { openCases, closedCases } = useMemo(() => {
    const open: Case[] = []
    const closed: Case[] = []
    // A fixed order: the newest first.
    const sorted = [...(cases ?? [])].sort((a, b) => b.id - a.id)
    sorted.forEach((caseItem) =>
      (isClosed(caseItem) ? closed : open).push(caseItem)
    )
    return { openCases: open, closedCases: closed }
  }, [cases])

  const handleRowClick = (obj: Case, _index: number, e: React.MouseEvent) =>
    navigateWithModifier(e, `/zaken/${obj.id}`)

  return (
    <Column gap="x-large">
      <section>
        <TabSectionHeading
          title={`Open zaken${openCases.length > 0 ? ` (${openCases.length})` : ""}`}
          action={
            <Button
              onClick={() =>
                void navigate(`/vve/${hoaId}/zaken/nieuw`, { state: linkState })
              }
              icon={PlusIcon}
              iconBefore
            >
              Nieuwe zaak aanmaken
            </Button>
          }
        />
        <Table
          data={openCases}
          columns={openColumns}
          emptyPlaceholder="Geen open zaken gevonden"
          loading={isBusy}
          onClickRow={handleRowClick}
        />
      </section>

      {closedCases.length > 0 && (
        <section>
          <TabSectionHeading title={`Gesloten zaken (${closedCases.length})`} />
          <Table
            data={closedCases}
            columns={closedColumns}
            onClickRow={handleRowClick}
          />
        </section>
      )}
    </Column>
  )
}

export default HoaCases
