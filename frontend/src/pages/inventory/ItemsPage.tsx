import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Download,
  Eye,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES } from '../../constant/role'
import { itemDetailPath } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDepartments } from '../../hooks/useDepartments'
import { useItems } from '../../hooks/useItems'
import { useLocations } from '../../hooks/useLocations'
import type { ImportItemsResult, Item } from '../../types/item'
import { CreateItemDialog } from './CreateItemDialog'
import { ExportItemsDialog } from './ExportItemsDialog'
import { ImportItemsDialog } from './ImportItemsDialog'

const PAGE_LIMIT = 10
const TABLE_COLUMNS = 6

const detailLinkClass =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-xs transition-colors duration-150 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none'

/* ---------- Bagian kecil yang dipakai ulang ---------- */

function FilterField({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  )
}

function ItemIdentity({ item }: { item: Item }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold whitespace-nowrap text-gray-900">
        {item.name}
      </p>
      <p className="font-mono text-xs whitespace-nowrap text-gray-500">
        {item.code}
      </p>
    </div>
  )
}

function NameCodeCell({ name, code }: { name: string; code: string }) {
  return (
    <div className="whitespace-nowrap">
      <p className="text-gray-900">{name}</p>
      <p className="font-mono text-xs text-gray-500">{code}</p>
    </div>
  )
}

function EmptyState({ hasActiveFilter }: { hasActiveFilter: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100">
        <Package className="h-5 w-5 text-gray-400" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-gray-900">
        {hasActiveFilter ? 'Tidak ada barang yang cocok' : 'Belum ada barang'}
      </p>
      <p className="max-w-xs text-sm text-gray-500">
        {hasActiveFilter
          ? 'Coba ubah kata kunci atau filter.'
          : 'Barang yang ditambahkan akan muncul di sini.'}
      </p>
    </div>
  )
}

/* ---------- Tampilan mobile ---------- */

function ItemMobileCard({ item }: { item: Item }) {
  return (
    <li className="space-y-3 border-b border-gray-100 p-4 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">
            {item.name}
          </p>
          <p className="truncate font-mono text-xs text-gray-500">
            {item.code}
          </p>
        </div>
        <Badge variant="blue">{item.quantity ?? 0} unit</Badge>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-gray-50 px-3 py-2.5 text-sm">
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">Department</dt>
          <dd className="mt-0.5 truncate font-medium text-gray-900">
            {item.department.name}
          </dd>
          <dd className="font-mono text-xs text-gray-500">
            {item.department.code}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-gray-500">Lokasi</dt>
          <dd className="mt-0.5 truncate font-medium text-gray-900">
            {item.location.name}
          </dd>
          <dd className="font-mono text-xs text-gray-500">
            {item.location.code}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Tahun pengadaan</dt>
          <dd className="mt-0.5 font-medium text-gray-900">
            {item.procurementYear}
          </dd>
        </div>
      </dl>

      <Link
        to={itemDetailPath(item.id)}
        className={`${detailLinkClass} w-full`}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        Lihat detail
      </Link>
    </li>
  )
}

/* ---------- Halaman ---------- */

export function ItemsPage() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)
  const debouncedSearch = useDebouncedValue(search, 300)

  const { items, pagination, isLoading, error, refetch } = useItems(
    page,
    PAGE_LIMIT,
    {
      search: debouncedSearch,
      departmentId,
      locationId,
    },
  )

  const {
    departments,
    isLoading: isDepartmentsLoading,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useDepartments(true)

  const {
    locations,
    isLoading: isLocationsLoading,
    error: locationsError,
    refetch: refetchLocations,
  } = useLocations(true)

  const hasActiveFilter =
    search !== '' || departmentId !== '' || locationId !== ''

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

  const filteredLocations = departmentId
    ? locations.filter((location) => location.department?.id === departmentId)
    : locations

  const locationOptions: SelectOption[] = [
    {
      value: '',
      label: isLocationsLoading ? 'Memuat lokasi...' : 'Semua lokasi',
    },
    ...filteredLocations.map((location) => ({
      value: location.id,
      label: location.department
        ? `${location.name} (${location.code}) – ${location.department.code}`
        : `${location.name} (${location.code})`,
    })),
  ]

  function handleSearchChange(value: string): void {
    setSearch(value)
    setPage(1)
  }

  function handleDepartmentChange(value: string): void {
    setDepartmentId(value)
    setLocationId('')
    setPage(1)
  }

  function handleLocationChange(value: string): void {
    setLocationId(value)
    setPage(1)
  }

  function resetFilters(): void {
    setSearch('')
    setDepartmentId('')
    setLocationId('')
    setPage(1)
  }

  const closeToast = useCallback(() => setToast(null), [])

  function handleCreated(message: string): void {
    setIsCreateOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleImported(result: ImportItemsResult): void {
    setToast({
      message: `Import selesai: ${result.created} barang ditambahkan, ${result.skipped} dilewati.`,
      variant: 'success',
    })
    refetch()
  }

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  const activeFilterCount =
    (departmentId !== '' ? 1 : 0) + (locationId !== '' ? 1 : 0)

  return (
    <div className="space-y-5">
      {/* Header halaman + aksi */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Barang
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Data barang inventaris beserta department dan lokasinya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setIsExportOpen(true)}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export
          </Button>
          {isSuperAdmin ? (
            <>
              <Button variant="secondary" onClick={() => setIsImportOpen(true)}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                Import
              </Button>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah barang
              </Button>
            </>
          ) : null}
        </div>
      </header>

      {/* Pencarian + filter */}
      <section
        aria-label="Filter barang"
        className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="filter-search"
              type="search"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Cari nama atau kode barang"
              aria-label="Cari barang"
              className="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm text-gray-900 shadow-xs transition-colors duration-150 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none motion-reduce:transition-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen((previous) => !previous)}
            aria-expanded={isFilterOpen}
            aria-controls="items-filter-panel"
            aria-label="Filter department dan lokasi"
            className={`relative inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-xs transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none ${
              isFilterOpen || activeFilterCount > 0
                ? 'border-blue-300 bg-blue-50 text-blue-700'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Filter</span>
            {activeFilterCount > 0 ? (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-xs font-semibold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          {hasActiveFilter ? (
            <Button
              variant="ghost"
              onClick={resetFilters}
              aria-label="Reset filter"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          ) : null}
        </div>

        {isFilterOpen ? (
          <div
            id="items-filter-panel"
            className="mt-4 space-y-3 border-t border-gray-100 pt-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FilterField id="filter-department" label="Department">
                <Select
                  id="filter-department"
                  label="Filter department"
                  value={departmentId}
                  onChange={(event) =>
                    handleDepartmentChange(event.target.value)
                  }
                  options={departmentOptions}
                  disabled={isDepartmentsLoading}
                  className="w-full"
                />
              </FilterField>

              <FilterField id="filter-location" label="Lokasi">
                <Select
                  id="filter-location"
                  label="Filter lokasi"
                  value={locationId}
                  onChange={(event) =>
                    handleLocationChange(event.target.value)
                  }
                  options={locationOptions}
                  disabled={isLocationsLoading}
                  className="w-full"
                />
              </FilterField>
            </div>

            {departmentsError || locationsError ? (
              <div className="flex flex-col gap-1">
                {departmentsError ? (
                  <button
                    type="button"
                    onClick={refetchDepartments}
                    className="text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
                  >
                    Gagal memuat department. Coba lagi
                  </button>
                ) : null}
                {locationsError ? (
                  <button
                    type="button"
                    onClick={refetchLocations}
                    className="text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
                  >
                    Gagal memuat lokasi. Coba lagi
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Daftar */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">Daftar barang</h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} barang</Badge>
          ) : null}
        </div>

        {error ? (
          <div className="space-y-3 p-4">
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <>
            {/* Tabel (desktop) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500">
                  <tr className="border-b border-gray-200">
                    <th scope="col" className="px-4 py-3">
                      Barang
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Department
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Lokasi
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Tahun
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Unit
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: TABLE_COLUMNS }).map(
                          (__, cellIndex) => (
                            <td key={cellIndex} className="px-4 py-4">
                              <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                            </td>
                          ),
                        )}
                      </tr>
                    ))
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={TABLE_COLUMNS}>
                        <EmptyState hasActiveFilter={hasActiveFilter} />
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                      >
                        <td className="px-4 py-3 align-middle">
                          <ItemIdentity item={item} />
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <NameCodeCell
                            name={item.department.name}
                            code={item.department.code}
                          />
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <NameCodeCell
                            name={item.location.name}
                            code={item.location.code}
                          />
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap text-gray-700">
                          {item.procurementYear}
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <Badge variant="blue">{item.quantity ?? 0}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right align-middle">
                          <Link
                            to={itemDetailPath(item.id)}
                            className={detailLinkClass}
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Lihat
                            <span className="sr-only">detail {item.name}</span>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Kartu (mobile) */}
            <ul className="md:hidden">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <li
                    key={index}
                    className="space-y-3 border-b border-gray-100 p-4 last:border-b-0"
                  >
                    <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                    <div className="h-16 w-full animate-pulse rounded-lg bg-gray-100" />
                  </li>
                ))
              ) : items.length === 0 ? (
                <li>
                  <EmptyState hasActiveFilter={hasActiveFilter} />
                </li>
              ) : (
                items.map((item) => <ItemMobileCard key={item.id} item={item} />)
              )}
            </ul>
          </>
        )}

        {pagination ? (
          <div className="flex flex-col gap-3 border-t border-gray-200 bg-gray-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Menampilkan {startItem}–{endItem} dari {pagination.total} barang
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

      <CreateItemDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
        departments={departments}
        isDepartmentsLoading={isDepartmentsLoading}
        departmentsError={departmentsError}
        refetchDepartments={refetchDepartments}
      />

      <ImportItemsDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={handleImported}
      />

      <ExportItemsDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExported={(message) => setToast({ message, variant: 'success' })}
        filterOptions={{
          departments,
          locations,
          isDepartmentsLoading,
          isLocationsLoading,
          departmentsError,
          locationsError,
          refetchDepartments,
          refetchLocations,
        }}
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />
    </div>
  )
}