import { useCallback, useState } from 'react'
import { Building2, Eye, Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES } from '../../constant/role'
import { departmentDetailPath } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { useDepartments } from '../../hooks/useDepartments'
import type { Department } from '../../types/department'
import { CreateDepartmentDialog } from './CreateDepartmentDialog'
import { EditDepartmentDialog } from './EditDepartmentDialog'

export function DepartmentsPage() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const { departments, isLoading, error, refetch } = useDepartments(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] =
    useState<Department | null>(null)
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
    setEditingDepartment(null)
    setToast({ message, variant: 'success' })
    refetch()
  }

  return (
    <div className="space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Department</h1>
          <p className="text-sm text-gray-500">
            Daftar department dan lokasi yang dimilikinya.
          </p>
        </div>
        {isSuperAdmin ? (
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah department
          </Button>
        ) : null}
      </header>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
          <h2 className="text-sm font-medium text-gray-900">
            Daftar department
          </h2>
          {!isLoading && !error ? (
            <Badge variant="blue">{departments.length} department</Badge>
          ) : null}
        </div>

        {error ? (
          <div className="space-y-2 p-3">
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    Department
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Kode
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Lokasi
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, rowIndex) => (
                    <tr key={rowIndex}>
                      {Array.from({ length: 4 }).map((__, cellIndex) => (
                        <td key={cellIndex} className="px-3 py-2">
                          <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : departments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6">
                      <div className="flex flex-col items-center gap-1 text-center">
                        <Building2
                          className="h-5 w-5 text-gray-400"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-medium text-gray-900">
                          Belum ada department
                        </p>
                        <p className="text-xs text-gray-500">
                          Data department tidak ditemukan.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  departments.map((department) => (
                    <tr
                      key={department.id}
                      className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                    >
                      <td className="px-3 py-2">
                        <span className="font-medium whitespace-nowrap text-gray-900">
                          {department.name}
                        </span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <Badge variant="blue">{department.code}</Badge>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                        {department.locations?.length ?? 0}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={departmentDetailPath(department.id)}
                            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:min-h-9"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Lihat
                          </Link>
                          {isSuperAdmin ? (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingDepartment(department)
                              }
                              aria-label={`Edit ${department.name}`}
                              title="Edit department"
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:h-9 sm:w-9"
                            >
                              <Pencil
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <CreateDepartmentDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      {editingDepartment ? (
        <EditDepartmentDialog
          key={editingDepartment.id}
          department={editingDepartment}
          onClose={() => setEditingDepartment(null)}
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
