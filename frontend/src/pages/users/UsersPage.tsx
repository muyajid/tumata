import { useCallback, useState } from 'react'
import { Download, Plus, Search, Upload, UserX, X } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import type { BadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES, isRole } from '../../constant/role'
import type { Role } from '../../constant/role'
import { useAuth } from '../../hooks/useAuth'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDepartments } from '../../hooks/useDepartments'
import { useUsers } from '../../hooks/useUsers'
import { updateUserStatus } from '../../services/user'
import type { ImportUsersResult, User } from '../../types/user'
import { getErrorMessage } from '../../utils/error'
import { CreateUserDialog } from './CreateUserDialog'
import { EditUserDialog } from './EditUserDialog'
import { ExportUsersDialog } from './ExportUsersDialog'
import { ImportUsersDialog } from './ImportUsersDialog'
import { UserActionsMenu } from './UserActionsMenu'

const PAGE_LIMIT = 10

const roleBadgeVariant: Record<Role, BadgeVariant> = {
  'Super Admin': 'blue',
  Admin: 'amber',
  User: 'gray',
}

const roleOptions: SelectOption[] = [
  { value: '', label: 'Semua role' },
  { value: ROLES.SUPER_ADMIN, label: ROLES.SUPER_ADMIN },
  { value: ROLES.ADMIN, label: ROLES.ADMIN },
  { value: ROLES.USER, label: ROLES.USER },
]

export function UsersPage() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [departmentId, setDepartmentId] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [statusTarget, setStatusTarget] = useState<User | null>(null)
  const [isStatusUpdating, setIsStatusUpdating] = useState(false)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)
  const debouncedSearch = useDebouncedValue(search, 300)

  const { users, pagination, isLoading, error, refetch } = useUsers(
    page,
    PAGE_LIMIT,
    {
      search: debouncedSearch,
      role,
      departmentId: isSuperAdmin ? departmentId : '',
    },
  )

  const {
    departments,
    isLoading: isDepartmentsLoading,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useDepartments(isSuperAdmin)

  const hasActiveFilter = search !== '' || role !== '' || departmentId !== ''

  const departmentOptions: SelectOption[] = [
    {
      value: '',
      label: isDepartmentsLoading
        ? 'Memuat department...'
        : 'Semua department',
    },
    ...departments.map((department) => ({
      value: department.id,
      label: `${department.name} (${department.code})`,
    })),
  ]

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  function handleSearchChange(value: string): void {
    setSearch(value)
    setPage(1)
  }

  function handleRoleChange(value: string): void {
    setRole(isRole(value) ? value : '')
    setPage(1)
  }

  function handleDepartmentChange(value: string): void {
    setDepartmentId(value)
    setPage(1)
  }

  function resetFilters(): void {
    setSearch('')
    setRole('')
    setDepartmentId('')
    setPage(1)
  }

  const closeToast = useCallback(() => setToast(null), [])

  function handleCreated(message: string): void {
    setIsCreateOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleUpdated(message: string): void {
    setEditingUser(null)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleImported(result: ImportUsersResult): void {
    setToast({
      message: `Import selesai: ${result.created} pengguna ditambahkan, ${result.skipped} dilewati.`,
      variant: 'success',
    })
    refetch()
  }

  async function handleToggleStatus(): Promise<void> {
    if (!statusTarget) return

    const nextActive = !statusTarget.isActive
    const targetName = statusTarget.username

    setIsStatusUpdating(true)
    try {
      await updateUserStatus(statusTarget.id, nextActive)
      setStatusTarget(null)
      setToast({
        message: `Pengguna ${targetName} berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
        variant: 'success',
      })
      refetch()
    } catch (error) {
      setStatusTarget(null)
      setToast({ message: getErrorMessage(error), variant: 'error' })
    } finally {
      setIsStatusUpdating(false)
    }
  }

  return (
    <div className="space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Pengguna</h1>
          <p className="text-sm text-gray-500">
            Daftar akun pengguna Tumata.
          </p>
        </div>
        {isSuperAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => setIsExportOpen(true)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export
            </Button>
            <Button
              variant="secondary"
              onClick={() => setIsImportOpen(true)}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import
            </Button>
            <Button onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah pengguna
            </Button>
          </div>
        ) : null}
      </header>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
          <h2 className="text-sm font-medium text-gray-900">Daftar pengguna</h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} pengguna</Badge>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 border-b border-gray-200 p-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Cari username, email, atau telepon"
              aria-label="Cari pengguna"
              className="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-8 text-sm text-gray-900 transition-colors duration-150 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none motion-reduce:transition-none"
            />
          </div>

          <Select
            id="filter-role"
            label="Filter role"
            value={role}
            onChange={(event) => handleRoleChange(event.target.value)}
            options={roleOptions}
          />

          {isSuperAdmin ? (
            <Select
              id="filter-department"
              label="Filter department"
              value={departmentId}
              onChange={(event) =>
                handleDepartmentChange(event.target.value)
              }
              options={departmentOptions}
              disabled={isDepartmentsLoading}
            />
          ) : null}

          {hasActiveFilter ? (
            <Button variant="ghost" onClick={resetFilters}>
              <X className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          ) : null}

          {departmentsError ? (
            <button
              type="button"
              onClick={refetchDepartments}
              className="text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
            >
              Gagal memuat department. Coba lagi
            </button>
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
                    Pengguna
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Kontak
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Role
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Department
                  </th>
                  <th scope="col" className="px-3 py-2">
                    Status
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
                  Array.from({ length: 5 }).map((_, rowIndex) => (
                    <tr key={rowIndex}>
                      {Array.from({
                        length: isSuperAdmin ? 6 : 5,
                      }).map((__, cellIndex) => (
                        <td key={cellIndex} className="px-3 py-2">
                          <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isSuperAdmin ? 6 : 5}
                      className="px-3 py-6"
                    >
                      <div className="flex flex-col items-center gap-1 text-center">
                        <UserX
                          className="h-5 w-5 text-gray-400"
                          aria-hidden="true"
                        />
                        <p className="text-sm font-medium text-gray-900">
                          {hasActiveFilter
                            ? 'Tidak ada pengguna yang cocok'
                            : 'Belum ada pengguna'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {hasActiveFilter
                            ? 'Coba ubah kata kunci atau filter.'
                            : 'Data pengguna tidak ditemukan.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  users.map((userItem) => (
                    <tr
                      key={userItem.id}
                      className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                    >
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700"
                          >
                            {userItem.username.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-medium whitespace-nowrap text-gray-900">
                            {userItem.username}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <p className="text-gray-900">{userItem.email}</p>
                        <p className="text-xs text-gray-500">
                          {userItem.phone}
                        </p>
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={roleBadgeVariant[userItem.role]}>
                          {userItem.role}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                        {userItem.department?.code ?? '-'}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={userItem.isActive ? 'green' : 'gray'}>
                          {userItem.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </td>
                      {isSuperAdmin ? (
                        <td className="px-3 py-2 text-right">
                          <UserActionsMenu
                            isActive={userItem.isActive}
                            username={userItem.username}
                            onEdit={() => setEditingUser(userItem)}
                            onToggleStatus={() => setStatusTarget(userItem)}
                          />
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination ? (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Menampilkan {startItem}–{endItem} dari {pagination.total} pengguna
            </p>
            {pagination.totalPages > 1 ? (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
                disabled={isLoading}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      <CreateUserDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      <ImportUsersDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={handleImported}
      />

      <ExportUsersDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        departments={departments}
        isDepartmentsLoading={isDepartmentsLoading}
        onExported={(message) =>
          setToast({ message, variant: 'success' })
        }
      />

      {editingUser ? (
        <EditUserDialog
          key={editingUser.id}
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onUpdated={handleUpdated}
        />
      ) : null}

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />

      <ConfirmDialog
        open={statusTarget !== null}
        title={
          statusTarget?.isActive
            ? 'Nonaktifkan pengguna?'
            : 'Aktifkan pengguna?'
        }
        message={
          statusTarget?.isActive
            ? `Pengguna ${statusTarget?.username ?? ''} tidak akan bisa login sampai diaktifkan kembali.`
            : `Pengguna ${statusTarget?.username ?? ''} akan dapat login kembali setelah diaktifkan.`
        }
        confirmLabel={statusTarget?.isActive ? 'Nonaktifkan' : 'Aktifkan'}
        variant={statusTarget?.isActive ? 'danger' : 'default'}
        loading={isStatusUpdating}
        onConfirm={() => void handleToggleStatus()}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  )
}
