import { Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import { ROLES } from '../constant/role'
import { ROUTES } from '../constant/routes'
import { LoginPage } from '../pages/auth/LoginPage'
import { CatalogPage } from '../pages/catalog/CatalogPage'
import { DamageReportsPage } from '../pages/damage-reports/DamageReportsPage'
import { MyDamageReportsPage } from '../pages/damage-reports/MyDamageReportsPage'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { ForbiddenPage } from '../pages/ForbiddenPage'
import { ArchivePage } from '../pages/inventory/ArchivePage'
import { DepartmentDetailPage } from '../pages/inventory/DepartmentDetailPage'
import { DepartmentsPage } from '../pages/inventory/DepartmentsPage'
import { ItemDetailPage } from '../pages/inventory/ItemDetailPage'
import { ItemsPage } from '../pages/inventory/ItemsPage'
import { LocationsPage } from '../pages/inventory/LocationsPage'
import { LoansPage } from '../pages/loans/LoansPage'
import { MyLoansPage } from '../pages/loans/MyLoansPage'
import { UsersPage } from '../pages/users/UsersPage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />

          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]} />
            }
          >
            <Route path={ROUTES.USERS} element={<UsersPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.ADMIN]} />
            }
          >
            <Route path={ROUTES.INVENTORY.ITEMS} element={<ItemsPage />} />
            <Route
              path={ROUTES.INVENTORY.ITEM_DETAIL}
              element={<ItemDetailPage />}
            />
            <Route
              path={ROUTES.INVENTORY.DEPARTMENTS}
              element={<DepartmentsPage />}
            />
            <Route
              path={ROUTES.INVENTORY.DEPARTMENT_DETAIL}
              element={<DepartmentDetailPage />}
            />
            <Route
              path={ROUTES.INVENTORY.LOCATIONS}
              element={<LocationsPage />}
            />
            <Route path={ROUTES.INVENTORY.ARCHIVE} element={<ArchivePage />} />
            <Route path={ROUTES.LOANS} element={<LoansPage />} />
            <Route
              path={ROUTES.DAMAGE_REPORTS}
              element={<DamageReportsPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[ROLES.USER]} />}>
            <Route path={ROUTES.CATALOG} element={<CatalogPage />} />
            <Route path={ROUTES.MY_LOANS} element={<MyLoansPage />} />
            <Route
              path={ROUTES.MY_DAMAGE_REPORTS}
              element={<MyDamageReportsPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  )
}
