import { useCallback, useState } from 'react'
import { ArrowLeft, Building2, MapPin, Pencil, Plus } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES } from '../../constant/role'
import { ROUTES } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { useDepartment } from '../../hooks/useDepartment'
import type { Location } from '../../types/location'
import { CreateLocationDialog } from './CreateLocationDialog'
import { EditLocationDialog } from './EditLocationDialog'

export function DepartmentDetailPage() {
  const { departmentId } = useParams<{ departmentId: string }>()
  const { department, isLoading, error, refetch } = useDepartment(departmentId)
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(
    null,
  )
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)

  const closeToast = useCallback(() => setToast(null), [])

  function handleCreated(message: string): void {
    setIsCreateOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleUpdated(message: string): void {
    setEditingLocation(null)
    setToast({ message, variant: 'success' })
    refetch()
  }

  const locations = department?.locations ?? []

  return (
    <div className="space-y-3">
      <header className="space-y-1">
        <Link
          to={ROUTES.INVENTORY.DEPARTMENTS}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors duration-150 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Department
        </Link>

        {isLoading ? (
          <div className="space-y-1.5">
            <div className="h-5 w-48 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-64 animate-pulse rounded bg-gray-100" />
          </div>
        ) : department ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">
                {department.name}
              </h1>
              <Badge variant="blue">{department.code}</Badge>
            </div>
            {isSuperAdmin ? (
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah lokasi
              </Button>
            ) : null}
          </div>
        ) : (
          <h1 className="text-lg font-semibold text-gray-900">
            Detail Department
          </h1>
        )}
        <p className="text-sm text-gray-500">
          Daftar lokasi yang dimiliki department ini.
        </p>
      </header>

      {error ? (
        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-3">
          <Alert variant="error">{error}</Alert>
          <Button variant="secondary" onClick={refetch}>
            Coba lagi
          </Button>
        </div>
      ) : !isLoading && !department ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col items-center gap-1 text-center">
            <Building2 className="h-5 w-5 text-gray-400" aria-hidden="true" />
            <p className="text-sm font-medium text-gray-900">
              Department tidak ditemukan
            </p>
            <p className="text-xs text-gray-500">
              Data department mungkin sudah dihapus atau tidak tersedia.
            </p>
            <Link
              to={ROUTES.INVENTORY.DEPARTMENTS}
              className="mt-1 inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none sm:min-h-0"
            >
              Kembali ke daftar department
            </Link>
          </div>
        </div>
      ) : (
        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
            <h2 className="text-sm font-medium text-gray-900">Lokasi</h2>
            {!isLoading ? (
              <Badge variant="blue">{locations.length} lokasi</Badge>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    Nama lokasi
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Kode
                  </th>
                  {isSuperAdmin ? (
                    <th scope="col" className="px-3 py-2 text-right">
                      Aksi
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, rowIndex) => (
                    <tr key={rowIndex}>
                      <td className="px-3 py-2">
                        <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                      </td>
                      <td className="px-3 py-2">
                        <div className="h-4 w-12 animate-pulse rounded bg-gray-100" />
                      </td>
                      {isSuperAdmin ? (
                        <td className="px-3 py-2">
                          <div className="ml-auto h-4 w-8 animate-pulse rounded bg-gray-100" />
                        </td>
                      ) : null}
                    </tr>
                  ))
                ) : locations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isSuperAdmin ? 3 : 2}
                      className="px-3 py-6"
                    >
                      <div className="flex flex-col items-center gap-1 text-center">
                        <MapPin
                          className="h-5 w-5 text-gray-400"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-medium text-gray-900">
                          Belum ada lokasi
                        </p>
                        <p className="text-xs text-gray-500">
                          Department ini belum memiliki lokasi.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  locations.map((location) => (
                    <tr
                      key={location.id}
                      className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                    >
                      <td className="px-3 py-2">
                        <span className="font-medium whitespace-nowrap text-gray-900">
                          {location.name}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant="gray">{location.code}</Badge>
                      </td>
                      {isSuperAdmin ? (
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => setEditingLocation(location)}
                            aria-label={`Edit ${location.name}`}
                            title="Edit lokasi"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:h-9 sm:w-9"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {department ? (
        <CreateLocationDialog
          open={isCreateOpen}
          departmentId={department.id}
          departmentName={department.name}
          onClose={() => setIsCreateOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}

      {editingLocation ? (
        <EditLocationDialog
          key={editingLocation.id}
          location={editingLocation}
          onClose={() => setEditingLocation(null)}
          onUpdated={handleUpdated}
        />
      ) : null}

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />
    </div>
  )
}
