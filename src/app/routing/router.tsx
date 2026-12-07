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
    children: [
      {
        index: true,
        element: <RedirectToSearch />
      },
      {
        path: "zoeken",
        element: <SearchPage />
      },
      {
        path: "adres/:bagId",
        element: <AddressPage />
      },
      {
        path: "bpmn",
        element: <BpmnPage />
      },
      {
        path: "taken",
        element: <TasksPage />
      },
      {
        path: "vve/:hoaId",
        element: <AddressPage />
      },
      {
        path: "vve/:hoaId/zaken/nieuw",
        element: <CaseCreatePage />
      },
      {
        path: "vve/:hoaId/woningen",
        element: <ApartmentsPage />
      },
      {
        path: "zaken",
        element: <CasesPage />
      },
      {
        path: "zaken/:caseId",
        element: <CaseDetailsPage />
      },
      {
        path: "import",
        element: <ImportPage />
      },
      {
        path: "vve",
        element: <HoasPage />
      },
      {
        // Any other path: the 404 page, inside the layout.
        path: "*",
        element: <NotFoundPage />
      }
    ]
  }
]

const router = createBrowserRouter(routes)

export default router
