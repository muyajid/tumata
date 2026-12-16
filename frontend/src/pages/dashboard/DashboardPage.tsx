import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MENU_BY_ROLE } from '../../constant/menu'
import { ROLES } from '../../constant/role'
import { ROUTES } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { UserDashboard } from './UserDashboard'

export function DashboardPage() {
  const { user } = useAuth()

  if (user?.role === ROLES.USER) {
    return <UserDashboard />
  }

  const menuItems = user
    ? MENU_BY_ROLE[user.role].filter((item) => item.path !== ROUTES.DASHBOARD)
    : []

  return (
    <div className="space-y-3">
      <header>
        <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          Selamat datang, {user?.username ?? 'pengguna'}.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {menuItems.map((item) => {
          const Icon = item.icon
          const target = item.path ?? item.children?.[0]?.path
          if (!target) return null

          return (
            <Link
              key={item.label}
              to={target}
              className="group rounded-xl border border-gray-200 bg-white p-3 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50/50 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <ArrowUpRight
                  className="h-4 w-4 text-gray-300 transition-colors duration-150 group-hover:text-blue-500 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-sm font-medium text-gray-900">
                {item.label}
              </p>
              {item.description ? (
                <p className="mt-0.5 text-xs text-gray-500">
                  {item.description}
                </p>
              ) : null}
            </Link>
          )
        })}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
        <h2 className="text-sm font-semibold text-gray-900">Informasi akun</h2>
        <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-gray-500">Username</dt>
            <dd className="font-medium text-gray-900">
              {user?.username ?? '-'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500">Role</dt>
            <dd className="font-medium text-gray-900">{user?.role ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500">Department</dt>
            <dd className="font-medium text-gray-900">
              {user?.department
                ? `${user.department.name} (${user.department.code})`
                : '-'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
