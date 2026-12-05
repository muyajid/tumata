import { ShieldX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../constant/routes'

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldX className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-2 text-base font-semibold text-gray-900">
          Akses ditolak
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Anda tidak memiliki hak akses ke halaman ini.
        </p>
        <Link
          to={ROUTES.DASHBOARD}
          className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none"
        >
          Kembali ke dashboard
        </Link>
      </div>
    </div>
  )
}
