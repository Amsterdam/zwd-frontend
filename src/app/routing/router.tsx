import { DefaultLayout } from "app/components"
import {
  AddressPage,
  ApartmentsPage,
  CaseCreatePage,
  CaseDetailsPage,
  CasesPage,
  NotFoundPage,
  RouteErrorPage,
  SearchPage,
  TasksPage,
  BpmnPage,
  ImportPage
} from "app/pages"
import { HoasPage } from "app/pages/HoasPage/HoasPage"
import { setRoutes, titled } from "./routeTitles"
import {
  createBrowserRouter,
  Navigate,
  useLocation,
  type RouteObject
} from "react-router-dom"

const RedirectToSearch = () => {
  const location = useLocation()
  const searchParams = location.search
  return <Navigate to={`/zoeken${searchParams}`} replace />
}

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <DefaultLayout />,
    errorElement: <RouteErrorPage />,
    ...titled("Home"),
    children: [
      {
        index: true,
        element: <RedirectToSearch />
      },
      {
        path: "zoeken",
        element: <SearchPage />,
        ...titled("Zoeken")
      },
      {
        path: "adres/:bagId",
        element: <AddressPage />,
        ...titled("VvE-details")
      },
      {
        path: "bpmn",
        element: <BpmnPage />,
        ...titled("BPMN")
      },
      {
        path: "taken",
        element: <TasksPage />,
        ...titled("Takenoverzicht")
      },
      {
        path: "vve",
        ...titled("VvE-overzicht"),
        children: [
          { index: true, element: <HoasPage /> },
          {
            path: ":hoaId",
            ...titled("VvE-details"),
            children: [
              { index: true, element: <AddressPage /> },
              {
                path: "zaken/nieuw",
                element: <CaseCreatePage />,
                ...titled("Nieuwe zaak aanmaken")
              },
              {
                path: "woningen",
                element: <ApartmentsPage />,
                ...titled("Woningen")
              }
            ]
          }
        ]
      },
      {
        path: "zaken",
        ...titled("Zakenoverzicht"),
        children: [
          { index: true, element: <CasesPage /> },
          {
            path: ":caseId",
            element: <CaseDetailsPage />,
            ...titled("Zaakdetails")
          }
        ]
      },
      {
        path: "import",
        element: <ImportPage />,
        ...titled("Import")
      },
      {
        // Any other path: the 404 page, inside the layout.
        path: "*",
        element: <NotFoundPage />
      }
    ]
  }
]

// The breadcrumbs need the routes, see routeTitles.ts.
setRoutes(routes)

const router = createBrowserRouter(routes)

export default router
