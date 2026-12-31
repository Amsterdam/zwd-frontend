import { type FormEvent, useEffect, useRef, useState } from "react"
import {
  Button,
  Column,
  DataList,
  ErrorMessage,
  Label,
  Row,
  TextInput
} from "@amsterdam/design-system-react"
import { EditIcon } from "@amsterdam/design-system-react-icons"
import {
  useHomeownerAssociation,
  useUpdateHomeownerAssociation
} from "@/api/hooks"
import { useToast } from "@/components/toasts/useToast"

const INPUT_ID = "hoa-kvk"
const ERROR_ID = "hoa-kvk-error"

/**
 * The KVK number of a HOA as an item of its Data List, changed in the same way
 * as its fase (see FaseItem). It is looked up by the name of the HOA, so it can
 * be missing or wrong.
 */
export const KvkItem: React.FC<{ hoaId: number }> = ({ hoaId }) => {
  const { data: hoa } = useHomeownerAssociation(hoaId)
  const { mutate: updateHoa, isPending } = useUpdateHomeownerAssociation(hoaId)
  const [isEditing, setIsEditing] = useState(false)
  const [value, setValue] = useState("")
  const [hasError, setHasError] = useState(false)
  const { showToast } = useToast()

  // The focus goes to the input, and back to "Wijzigen" when done; not on the
  // first render.
  const inputRef = useRef<HTMLInputElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const hasEdited = useRef(false)
  useEffect(() => {
    if (isEditing) {
      hasEdited.current = true
      inputRef.current?.focus()
    } else if (hasEdited.current) {
      editButtonRef.current?.focus()
    }
  }, [isEditing])

  const onEdit = () => {
    // Not while the HOA loads: that would start without its number.
    if (!hoa) return
    setValue(hoa.kvk_nummer ?? "")
    setHasError(false)
    setIsEditing(true)
  }

  const onSave = (event: FormEvent) => {
    event.preventDefault()
    // Enter also submits while the button is disabled.
    if (isPending) return
    // A copied number can have spaces in it ("1234 5678").
    const number = value.replace(/\s/g, "")
    if (number && !/^\d{8}$/.test(number)) {
      setHasError(true)
      inputRef.current?.focus()
      return
    }
    setHasError(false)
    updateHoa(
      { kvk_nummer: number || null },
      {
        // On an error the input stays, with what was typed.
        onSuccess: () => {
          setIsEditing(false)
          showToast({
            severity: "success",
            title: number ? "KVK-nummer opgeslagen" : "KVK-nummer verwijderd"
          })
        }
      }
    )
  }

  return (
    <DataList.Item>
      <DataList.Key>KVK-nummer</DataList.Key>
      {isEditing ? (
        <DataList.Value>
          <form onSubmit={onSave} noValidate>
            <Column alignHorizontal="start">
              <Label htmlFor={INPUT_ID} className="ams-visually-hidden">
                Wat is het KVK-nummer van deze VvE?
              </Label>
              {hasError && (
                <ErrorMessage id={ERROR_ID}>Vul 8 cijfers in.</ErrorMessage>
              )}
              <TextInput
                id={INPUT_ID}
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputMode="numeric"
                autoComplete="off"
                size={10}
                invalid={hasError}
                aria-describedby={hasError ? ERROR_ID : undefined}
              />
              <Row gap="small" wrap>
                <Button type="submit" disabled={isPending}>
                  Opslaan
                </Button>
                <Button variant="secondary" onClick={() => setIsEditing(false)}>
                  Annuleren
                </Button>
              </Row>
            </Column>
          </form>
        </DataList.Value>
      ) : (
        <>
          <DataList.Value>{hoa?.kvk_nummer || "-"}</DataList.Value>
          <DataList.Actions>
            <Button
              ref={editButtonRef}
              variant="tertiary"
              icon={EditIcon}
              iconBefore
              disabled={!hoa}
              onClick={onEdit}
            >
              Wijzigen <span className="ams-visually-hidden">KVK-nummer</span>
            </Button>
          </DataList.Actions>
        </>
      )}
    </DataList.Item>
  )
}

export default KvkItem
