import { useParams, useSearchParams } from "react-router-dom"
import {
  Column,
  Grid,
  type GridColumnNumbers,
  Link,
  Paragraph,
  Skeleton,
  TabNavigation
} from "@amsterdam/design-system-react"
import { PageHeading, SectionHeading } from "app/components"
import MapView from "app/components/MapView/MapView"
import { useHomeownerAssociationByBagId } from "app/api/hooks"
import {
  useHomeownerAssociation,
  useHomeownerAssociationSubsidy
} from "app/state/rest"
import HoaDescription from "./HoaDescription"
import HoaCases from "./HoaCases"
import HoaOwners from "./HoaOwners"
import HoaApartments from "./Apartments/HoaApartments"
import HoaContacts from "./HoaContacts"
import Annotation from "./Annotation/Annotation"
import Communication from "./Communication"
import Subsidy from "./Subsidy/Subsidy"
import HoaTabLink from "./HoaTabLink"
import styles from "./AddressPage.module.css"

type Hoa = components["schemas"]["HomeownerAssociation"]

type Tab = {
  id: string
  label: string
  /** The content: one or more cells of the grid. */
  content: React.ReactNode
}

const TAB_PARAM = "tab"
const DEFAULT_TAB = "details"

const gridSpan: GridColumnNumbers = { narrow: 4, medium: 8, wide: 6 }

const DetailsTab: React.FC<{ hoa: Hoa }> = ({ hoa }) => (
  <>
    <Grid.Cell span={gridSpan}>
      <SectionHeading title="VvE-details" />
      <Column gap="large">
        <HoaDescription hoa={hoa} />
        <Paragraph size="small">
          Zie je onjuiste VvE-gegevens?{" "}
          <Link
            href="https://www.amsterdam.nl/stelselpedia/terugmelden/"
            target="_blank"
            rel="external noopener noreferrer"
          >
            Meld het hier
          </Link>
        </Paragraph>
      </Column>
    </Grid.Cell>
    {hoa.zip_code && (
      <Grid.Cell span={gridSpan} className={styles.mapCell}>
        <MapView zipCode={hoa.zip_code} />
      </Grid.Cell>
    )}
  </>
)

/** In place of the content of a tab while the HOA loads. */
const LoadingTab: React.FC = () => (
  <Grid.Cell span="all">
    <p className="ams-visually-hidden" role="status">
      De VvE wordt geladen.
    </p>
    <Skeleton>
      <Column>
        <Skeleton.Heading />
        <Skeleton.Paragraph lines={4} />
      </Column>
    </Skeleton>
  </Grid.Cell>
)

/**
 * A HOA: its pages as tabs right below the title (like an address in
 * zaken-frontend), with the content of the tab below them.
 */
export const AddressPage: React.FC = () => {
  const { bagId, hoaId } = useParams<{ bagId: string; hoaId: string }>()
  const hoaIdNumber = hoaId ? Number(hoaId) : undefined
  const { data: dataByBagId, isLoading: isLoadingByBagId } =
    useHomeownerAssociationByBagId(bagId)
  // The HOA stays while it loads again after a change: otherwise its tab would
  // go for a moment, with everything that is being edited there.
  const [dataByHoaId, { isBusy: isLoadingByHoaId }] = useHomeownerAssociation(
    hoaIdNumber,
    { keepUsingInvalidCache: true }
  )
  const hoa = bagId ? dataByBagId : dataByHoaId
  const [dataSubsidy] = useHomeownerAssociationSubsidy(hoa?.id)
  const [searchParams] = useSearchParams()

  const hasId = bagId || hoaId
  const loading = isLoadingByBagId || isLoadingByHoaId
  const tabParam = searchParams.get(TAB_PARAM)

  if (!hasId) return <PageHeading label="VvE-details" />

  if (!loading && !hoa?.id) {
    return (
      <>
        <PageHeading label="VvE-details" />
        <Grid.Cell span="all">
          <Paragraph>
            Er zijn geen VvE-gegevens gevonden voor dit adres.
          </Paragraph>
        </Grid.Cell>
      </>
    )
  }

  const inCell = (content: React.ReactNode) => (
    <Grid.Cell span="all">{content}</Grid.Cell>
  )

  // While the HOA loads, the tabs are there already, with skeletons in place
  // of their content (as in zaken-frontend).
  const content = (render: (hoa: Hoa) => React.ReactNode) =>
    hoa?.id ? render(hoa) : <LoadingTab />

  // Only when there are subsidies. Until they are loaded, only when the URL
  // asks for that tab: otherwise it would show for a moment and go again.
  const subsidyCount = dataSubsidy?.length ?? 0
  const showSubsidies =
    subsidyCount > 0 || (dataSubsidy === undefined && tabParam === "subsidies")

  const tabs: Tab[] = [
    {
      id: "details",
      label: "VvE-details",
      content: content((hoa) => <DetailsTab hoa={hoa} />)
    },
    {
      id: "zaken",
      label: "Zaken",
      content: content((hoa) => inCell(<HoaCases hoaId={hoa.id} />))
    },
    {
      id: "contactpersonen",
      label: "Contactpersonen",
      content: content((hoa) => inCell(<HoaContacts hoaId={hoa.id} />))
    },
    {
      id: "eigenaren",
      label: "Eigenaren",
      content: content((hoa) => inCell(<HoaOwners hoa={hoa} />))
    },
    {
      id: "woningen",
      label: "Woningen",
      content: content((hoa) => inCell(<HoaApartments hoa={hoa} />))
    },
    {
      id: "communicatie",
      label: "Communicatie",
      content: content((hoa) => inCell(<Communication hoaId={hoa.id} />))
    },
    {
      id: "aantekeningen",
      label: "Aantekeningen",
      content: content((hoa) => inCell(<Annotation hoaId={hoa.id} />))
    },
    // The number comes when the subsidies are loaded.
    ...(showSubsidies
      ? [
          {
            id: "subsidies",
            label:
              dataSubsidy === undefined
                ? "Subsidies"
                : `Subsidies (${subsidyCount})`,
            content: content(() => <Subsidy data={dataSubsidy} />)
          }
        ]
      : [])
  ]

  const activeTab =
    tabs.find(({ id }) => id === tabParam) ??
    tabs.find(({ id }) => id === DEFAULT_TAB)!

  return (
    <>
      {/* The name of the HOA; the breadcrumbs still say "VvE-details". */}
      <PageHeading label={hoa?.name ?? "VvE-details"} loading={loading} />
      <Grid.Cell span="all" appearance="flush">
        <TabNavigation accessibleName="Pagina's van deze VvE">
          <TabNavigation.List>
            {tabs.map(({ id, label }) => (
              <TabNavigation.Link
                key={id}
                linkComponent={HoaTabLink}
                href={`?${TAB_PARAM}=${id}`}
                aria-current={id === activeTab.id ? "page" : undefined}
              >
                {label}
              </TabNavigation.Link>
            ))}
          </TabNavigation.List>
        </TabNavigation>
      </Grid.Cell>
      <Grid.Subgrid span="all">{activeTab.content}</Grid.Subgrid>
    </>
  )
}

export default AddressPage
