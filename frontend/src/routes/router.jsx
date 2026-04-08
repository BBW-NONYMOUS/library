import { createBrowserRouter } from "react-router-dom";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { PermissionRoute } from "@/components/shared/permission-route";
import { PublicLayout } from "@/layouts/public-layout";
import { AuthLayout } from "@/layouts/auth-layout";
import { AdminLayout } from "@/layouts/admin-layout";
import { HomePage } from "@/pages/public/home-page";
import { CatalogPage } from "@/pages/public/catalog-page";
import { SearchResultsPage } from "@/pages/public/search-results-page";
import { PublicMaterialDetailsPage } from "@/pages/public/material-details-page";
import { LoginPage } from "@/pages/admin/login-page";
import { DashboardPage } from "@/pages/admin/dashboard-page";
import { UsersPage } from "@/pages/admin/users-page";
import { RolesPage } from "@/pages/admin/roles-page";
import { AuthorsPage } from "@/pages/admin/authors-page";
import { SubjectsPage } from "@/pages/admin/subjects-page";
import { CategoriesPage } from "@/pages/admin/categories-page";
import { PublishersPage } from "@/pages/admin/publishers-page";
import { MaterialsPage } from "@/pages/admin/materials-page";
import { CreateMaterialPage } from "@/pages/admin/create-material-page";
import { EditMaterialPage } from "@/pages/admin/edit-material-page";
import { AdminMaterialDetailsPage } from "@/pages/admin/material-details-page";
import { HoldingsPage } from "@/pages/admin/holdings-page";
import { LabelsPage } from "@/pages/admin/labels-page";
import { BorrowTransactionsPage } from "@/pages/admin/borrow-transactions-page";
import { BorrowBookPage } from "@/pages/admin/borrow-book-page";
import { ReturnBookPage } from "@/pages/admin/return-book-page";
import { ReportsPage } from "@/pages/admin/reports-page";
import { ActivityLogsPage } from "@/pages/admin/activity-logs-page";
import { SettingsPage } from "@/pages/admin/settings-page";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/",                                element: <HomePage /> },
      { path: "/catalog",                         element: <CatalogPage /> },
      { path: "/catalog/results",                 element: <SearchResultsPage /> },
      { path: "/catalog/materials/:materialId",   element: <PublicMaterialDetailsPage /> },
    ],
  },
  {
    path: "/admin/login",
    element: <AuthLayout />,
    children: [{ index: true, element: <LoginPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/admin",
        element: <AdminLayout />,
        children: [
          { index: true,    element: <PermissionRoute permissions={["view dashboard"]}><DashboardPage /></PermissionRoute> },
          { path: "users",  element: <PermissionRoute permissions={["view users"]}><UsersPage /></PermissionRoute> },
          { path: "roles",  element: <PermissionRoute permissions={["view roles"]}><RolesPage /></PermissionRoute> },
          { path: "authors",    element: <PermissionRoute permissions={["view authors"]}><AuthorsPage /></PermissionRoute> },
          { path: "subjects",   element: <PermissionRoute permissions={["view subjects"]}><SubjectsPage /></PermissionRoute> },
          { path: "categories", element: <PermissionRoute permissions={["view categories"]}><CategoriesPage /></PermissionRoute> },
          { path: "publishers", element: <PermissionRoute permissions={["view publishers"]}><PublishersPage /></PermissionRoute> },
          { path: "materials",              element: <PermissionRoute permissions={["view materials"]}><MaterialsPage /></PermissionRoute> },
          { path: "materials/create",       element: <PermissionRoute permissions={["create materials"]}><CreateMaterialPage /></PermissionRoute> },
          { path: "materials/:materialId/edit", element: <PermissionRoute permissions={["update materials"]}><EditMaterialPage /></PermissionRoute> },
          { path: "materials/:materialId",  element: <PermissionRoute permissions={["view materials"]}><AdminMaterialDetailsPage /></PermissionRoute> },
          { path: "holdings", element: <PermissionRoute permissions={["view holdings"]}><HoldingsPage /></PermissionRoute> },
          { path: "labels",   element: <PermissionRoute permissions={["view holdings"]}><LabelsPage /></PermissionRoute> },
          { path: "borrow-transactions",                           element: <PermissionRoute permissions={["view borrow transactions"]}><BorrowTransactionsPage /></PermissionRoute> },
          { path: "borrow-transactions/borrow",                   element: <PermissionRoute permissions={["create borrow transactions"]}><BorrowBookPage /></PermissionRoute> },
          { path: "borrow-transactions/:transactionId/return",    element: <PermissionRoute permissions={["return borrow transactions"]}><ReturnBookPage /></PermissionRoute> },
          { path: "reports",      element: <PermissionRoute permissions={["view reports"]}><ReportsPage /></PermissionRoute> },
          { path: "activity-logs",element: <PermissionRoute permissions={["view activity logs"]}><ActivityLogsPage /></PermissionRoute> },
          { path: "settings",     element: <PermissionRoute permissions={["view settings"]}><SettingsPage /></PermissionRoute> },
        ],
      },
    ],
  },
]);
