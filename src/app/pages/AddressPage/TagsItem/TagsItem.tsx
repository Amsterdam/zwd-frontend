import { useEffect, useRef, useState } from "react"
import {
  Button,
  Column,
  DataList,
  Label,
  Row,
  Skeleton
} from "@amsterdam/design-system-react"
import { EditIcon } from "@amsterdam/design-system-react-icons"
import { useTags } from "app/api/hooks"
import { useHomeownerAssociation } from "app/state/rest"
import { MultiSelectField } from "app/components/MultiSelectField/MultiSelectField"
import { useIsWideWindow } from "app/hooks/useIsWideWindow"
import { TagList } from "app/components/TagList/TagList"
import { useToast } from "app/components/toasts/useToast"

const SELECT_ID = "hoa-tags"

/**
 * The tags of a HOA as an item of its Data List, changed in the same way as
 * its fase (see FaseItem), but with a select for more than one.
 */
export const TagsItem: React.FC<{ hoaId: number }> = ({ hoaId }) => {
  const [hoa, { execPatch }] = useHomeownerAssociation(hoaId)
  const { data: tags } = useTags()
  const [isEditing, setIsEditing] = useState(false)
  // The ids of the chosen tags.
  const [value, setValue] = useState<string[]>([])
  // Once: a second click while saving would save again.
  const [isSaving, setIsSaving] = useState(false)
  const { showToast } = useToast()
  const isWideWindow = useIsWideWindow()

  // The focus goes back to "Wijzigen" when done; not on the first render.
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const hasEdited = useRef(false)
  useEffect(() => {
    if (isEditing) {
      hasEdited.current = true
    } else if (hasEdited.current) {
      editButtonRef.current?.focus()
    }
  }, [isEditing])

  const onEdit = () => {
    // Not while the HOA loads: that would start without its tags.
    if (!hoa) return
    setValue(hoa.tags.map(({ id }) => String(id)))
    setIsEditing(true)
  }

  const onSave = () => {
    setIsSaving(true)
    void execPatch({ tags: value.map(Number) }).then((response) => {
      setIsSaving(false)
      // On an error the response is empty: the select stays, without a toast.
      if (!response) return
      setIsEditing(false)
      showToast({
        severity: "success",
        title: value.length === 0 ? "Tags verwijderd" : "Tags opgeslagen"
      })
    })
  }

  return (
    <DataList.Item>
      <DataList.Key>Tags</DataList.Key>
      {isEditing ? (
        <DataList.Value>
          <Column>
            <Label htmlFor={SELECT_ID} className="ams-visually-hidden">
              Welke tags horen bij deze VvE?
            </Label>
            <MultiSelectField
              id={SELECT_ID}
              autoFocus
              // With the map beside the details, the page ends right below this
              // field: then upwards. Otherwise the map is below it, with room.
              menuPlacement={isWideWindow ? "top" : "bottom"}
              closeMenuOnSelect={false}
              options={(tags ?? []).map(({ id, name }) => ({
                value: id,
                label: name
              }))}
              value={value}
              onChange={setValue}
            />
            <Row gap="small" wrap>
              <Button onClick={onSave} disabled={isSaving}>
                Opslaan
              </Button>
              <Button variant="secondary" onClick={() => setIsEditing(false)}>
                Annuleren
              </Button>
            </Row>
          </Column>
        </DataList.Value>
      ) : (
        <>
          <DataList.Value>
            {!hoa && (
              <Skeleton>
                <Skeleton.Paragraph lines={1} />
              </Skeleton>
            )}
            {hoa && (hoa.tags.length > 0 ? <TagList tags={hoa.tags} /> : "-")}
          </DataList.Value>
          <DataList.Actions>
            <Button
              ref={editButtonRef}
              variant="tertiary"
              icon={EditIcon}
              iconBefore
              disabled={!tags}
              onClick={onEdit}
            >
              Wijzigen <span className="ams-visually-hidden">tags</span>
            </Button>
          </DataList.Actions>
        </>
      )}
    </DataList.Item>
  )
}

export default TagsItem
