import { useEffect, useRef, useState } from "react"
import {
  Badge,
  Button,
  Column,
  DataList,
  Label,
  Paragraph,
  Row,
  Select,
  Skeleton
} from "@amsterdam/design-system-react"
import { EditIcon } from "@amsterdam/design-system-react-icons"
import { useFases, useHomeownerAssociation } from "app/state/rest"
import { useToast } from "app/components/toasts/useToast"
import { formatDate } from "app/utils"

const SELECT_ID = "hoa-fase"

/** Green is the Badge without a color. */
const getBadgeColor = (color?: components["schemas"]["ColorEnum"]) =>
  color === "green" ? undefined : color

/**
 * The fase of a HOA as an item of its Data List, chosen by hand (a HOA has
 * none or one). "Wijzigen" turns the value into a select, right in the list,
 * with "Opslaan" and "Annuleren" below it.
 *
 * Not the shared Form: that puts its fields in a grid of their own, which
 * does not fit in an item of a Data List. One select needs no more than state.
 */
export const FaseItem: React.FC<{ hoaId: number }> = ({ hoaId }) => {
  const [hoa, { execPatch }] = useHomeownerAssociation(hoaId)
  const [fases] = useFases()
  const [isEditing, setIsEditing] = useState(false)
  // The id of the chosen fase, or "" for none.
  const [value, setValue] = useState("")
  // Once: a second click while saving would save again.
  const [isSaving, setIsSaving] = useState(false)
  const { showToast } = useToast()

  // The focus goes to the select, and back to "Wijzigen" when done; not on
  // the first render.
  const selectRef = useRef<HTMLSelectElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const hasEdited = useRef(false)
  useEffect(() => {
    if (isEditing) {
      hasEdited.current = true
      selectRef.current?.focus()
    } else if (hasEdited.current) {
      editButtonRef.current?.focus()
    }
  }, [isEditing])

  // The API may leave it out: then the HOA has no fase.
  const fase = hoa?.fase ?? null
  const changedBy = hoa?.fase_changed_by
  const changedByName = changedBy?.first_name || changedBy?.email

  const onEdit = () => {
    // Not while the HOA loads: that would start without its fase.
    if (!hoa) return
    setValue(fase ? String(fase.id) : "")
    setIsEditing(true)
  }

  const onSave = () => {
    const id = value === "" ? null : Number(value)
    setIsSaving(true)
    void execPatch({ fase: id }).then((response) => {
      setIsSaving(false)
      // On an error the response is empty: the select stays, without a toast.
      if (!response) return
      setIsEditing(false)
      showToast({
        severity: "success",
        title: id === null ? "Fase verwijderd" : "Fase opgeslagen"
      })
    })
  }

  return (
    <DataList.Item>
      <DataList.Key>Fase</DataList.Key>
      {isEditing ? (
        <>
          <DataList.Value>
            <Column alignHorizontal="start">
              <Label htmlFor={SELECT_ID} className="ams-visually-hidden">
                In welke fase zit deze VvE?
              </Label>
              <Select
                id={SELECT_ID}
                ref={selectRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              >
                <Select.Option value="">Geen fase</Select.Option>
                {fases?.map(({ id, name }) => (
                  <Select.Option key={id} value={String(id)}>
                    {name}
                  </Select.Option>
                ))}
              </Select>
              <Row gap="small" wrap>
                <Button
                  // variant="secondary"
                  onClick={onSave}
                  disabled={isSaving}
                >
                  Opslaan
                </Button>
                <Button variant="secondary" onClick={() => setIsEditing(false)}>
                  Annuleren
                </Button>
              </Row>
            </Column>
          </DataList.Value>
        </>
      ) : (
        <>
          <DataList.Value>
            {hoa ? (
              <Column gap="x-small" alignHorizontal="start">
                {fase ? (
                  <Badge label={fase.name} color={getBadgeColor(fase.color)} />
                ) : (
                  "-"
                )}
                {/* Also without a fase: then this is when it was removed. */}
                {hoa.fase_changed_at && (
                  <Paragraph size="small">
                    Gewijzigd op {formatDate(hoa.fase_changed_at)}
                    {changedByName && ` door ${changedByName}`}
                  </Paragraph>
                )}
              </Column>
            ) : (
              <Skeleton>
                <Skeleton.Paragraph lines={1} />
              </Skeleton>
            )}
          </DataList.Value>
          <DataList.Actions>
            {/* A button, not a link as in the example of ADS: it goes nowhere.
                Until the fases are there, there is nothing to choose from. */}
            <Button
              ref={editButtonRef}
              variant="tertiary"
              icon={EditIcon}
              iconBefore
              disabled={!fases}
              onClick={onEdit}
            >
              Wijzigen <span className="ams-visually-hidden">fase</span>
            </Button>
          </DataList.Actions>
        </>
      )}
    </DataList.Item>
  )
}

export default FaseItem
