import React from "react"
import { Paragraph } from "@amsterdam/design-system-react"
import { useBagPdok } from "@/api/hooks"
import MarkerCluster from "./MarkerCluster"
import type { BAGPdokAddressWithCoords } from "./MarkerCluster"

type Props = {
  zipCode?: string
}

const parsePointString = (point: string) => {
  const [lng, lat] = point
    .replace("POINT(", "")
    .replace(")", "")
    .split(" ")
    .map(parseFloat)
  return { lat, lng }
}

export const MapView: React.FC<Props> = ({ zipCode }) => {
  const { data, isLoading } = useBagPdok(zipCode)
  const baseDoc = data?.response?.docs[0]

  if (isLoading) return null
  if (!baseDoc) return <Paragraph>Er is geen locatie gevonden.</Paragraph>

  let firstDoc: BAGPdokAddressWithCoords | undefined

  if (baseDoc?.centroide_ll) {
    const { lat, lng } = parsePointString(baseDoc.centroide_ll)
    firstDoc = {
      ...baseDoc,
      id: baseDoc.adresseerbaarobject_id,
      latitude: lat,
      longitude: lng
    }
  }

  const markers = firstDoc ? [firstDoc] : []

  return <MarkerCluster markers={markers} />
}

export default MapView
