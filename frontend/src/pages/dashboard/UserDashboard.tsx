import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Building2,
  ChevronRight,
  MapPin,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { useAuth } from '../../hooks/useAuth'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useDepartments } from '../../hooks/useDepartments'
import { useItems } from '../../hooks/useItems'
import { useLocations } from '../../hooks/useLocations'
import type { Item } from '../../types/item'
import { ItemDetailDialog } from './ItemDetailDialog'
import type { ItemDialogMode } from './ItemDetailDialog'

const PAGE_LIMIT = 9
const SKELETON_COUNT = 6

const GRID_CLASS = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].charAt(0).toUpperCase()
  return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase()
}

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

function ItemCard({
  item,
  onSelect,
  onBorrow,
}: {
  item: Item
  onSelect: (item: Item) => void
  onBorrow: (item: Item) => void
}) {
  const description = item.description?.trim()

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-blue-300 hover:shadow-md motion-reduce:transition-none">
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`Lihat detail ${item.name}`}
        className="absolute inset-0 z-0 cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none"
      />

      <div className="pointer-events-none relative flex flex-1 flex-col">
        {/* Identitas barang */}
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 ring-1 ring-blue-100"
          >
            {getInitials(item.name)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-gray-900">
              {item.name}
            </h3>
            <p className="truncate font-mono text-xs text-gray-500">
              {item.code}
            </p>
          </div>
        </div>

        {/* Deskripsi: tinggi dijaga agar kartu sebaris tetap sejajar */}
        <p
          className={`mt-3 line-clamp-2 min-h-10 text-sm leading-5 ${
            description ? 'text-gray-600' : 'text-gray-400'
          }`}
        >
          {description || 'Tanpa deskripsi.'}
        </p>

        {/* Lokasi dan department */}
        <dl className="mt-4 space-y-2 rounded-xl bg-gray-50 px-3.5 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <dt className="sr-only">Lokasi</dt>
            <MapPin
              className="h-4 w-4 shrink-0 text-gray-400"
              aria-hidden="true"
            />
            <dd className="truncate text-sm text-gray-800">
              {item.location.name}
            </dd>
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <dt className="sr-only">Department</dt>
            <Building2
              className="h-4 w-4 shrink-0 text-gray-400"
              aria-hidden="true"
            />
            <dd className="truncate text-sm text-gray-600">
              {item.department.name}
            </dd>
          </div>
        </dl>

        {/* Ringkasan dan ajakan bertindak */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Badge variant="blue">{item.quantity ?? 0} unit</Badge>
          <Badge>Tahun {item.procurementYear}</Badge>
          <button
            type="button"
            onClick={() => onBorrow(item)}
            aria-label={`Ajukan peminjaman ${item.name}`}
            className="pointer-events-auto relative z-10 ml-auto inline-flex min-h-10 items-center gap-0.5 rounded-md px-1 text-sm font-medium text-blue-600 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
          >
            Pinjam
            <ChevronRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  )
}

function ItemCardSkeleton() {
  return (
    <div
      className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5"
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-xl bg-gray-100" />
        <div className="space-y-2">
          <div className="h-4 w-36 animate-pulse rounded bg-gray-100" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-100" />
        </div>
      </div>
      <div className="mt-3 min-h-10 space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="mt-4 h-[70px] animate-pulse rounded-xl bg-gray-50" />
      <div className="mt-auto flex items-center gap-2 pt-4">
        <div className="h-6 w-16 animate-pulse rounded-full bg-gray-100" />
        <div className="h-6 w-20 animate-pulse rounded-full bg-gray-100" />
        <div className="ml-auto h-10 w-16 animate-pulse rounded-md bg-gray-100" />
      </div>
    </div>
  )
}

export function UserDashboard() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [selectedItem, setSelectedItem] = useState<{
    id: string
    mode: ItemDialogMode
  } | null>(null)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)
  const [search, setSearch] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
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

  const closeToast = useCallback(() => setToast(null), [])
  const handleNotify = useCallback(
    (message: string, variant: ToastVariant) => {
      setToast({ message, variant })
    },
    [],
  )

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  const hasActiveFilter =
    search !== '' || departmentId !== '' || locationId !== ''
  const activeFilterCount =
    (departmentId !== '' ? 1 : 0) + (locationId !== '' ? 1 : 0)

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

  function openDetail(item: Item): void {
    setSelectedItem({ id: item.id, mode: 'detail' })
  }

  function openLoan(item: Item): void {
    setSelectedItem({ id: item.id, mode: 'loan' })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Selamat datang, {user?.username ?? 'pengguna'}. Pilih barang yang
          ingin Anda pinjam.
        </p>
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
              id="user-filter-search"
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
            aria-controls="user-items-filter-panel"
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
            id="user-items-filter-panel"
            className="mt-4 space-y-3 border-t border-gray-100 pt-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FilterField id="user-filter-department" label="Department">
                <Select
                  id="user-filter-department"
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

              <FilterField id="user-filter-location" label="Lokasi">
                <Select
                  id="user-filter-location"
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

      <section className="space-y-4" aria-labelledby="item-list-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="item-list-title"
            className="text-base font-semibold text-gray-900"
          >
            Daftar barang
          </h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} barang</Badge>
          ) : null}
        </div>

        {error ? (
          <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5">
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        ) : isLoading ? (
          <div className={GRID_CLASS}>
            {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
              <ItemCardSkeleton key={index} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-5">
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <PackageSearch
                  className="h-6 w-6 text-gray-400"
                  aria-hidden="true"
                />
              </span>
              <p className="text-sm font-medium text-gray-900">
                {hasActiveFilter
                  ? 'Tidak ada barang yang cocok'
                  : 'Belum ada barang'}
              </p>
              <p className="max-w-xs text-sm text-gray-500">
                {hasActiveFilter
                  ? 'Coba ubah kata kunci atau filter.'
                  : 'Barang yang bisa dipinjam akan muncul di sini.'}
              </p>
            </div>
          </div>
        ) : (
          <div className={GRID_CLASS}>
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onSelect={openDetail}
                onBorrow={openLoan}
              />
            ))}
          </div>
        )}

        {pagination ? (
          <div className="flex flex-col gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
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

      {selectedItem ? (
        <ItemDetailDialog
          key={`${selectedItem.id}:${selectedItem.mode}`}
          itemId={selectedItem.id}
          initialMode={selectedItem.mode}
          onClose={() => setSelectedItem(null)}
          onNotify={handleNotify}
          onCreated={refetch}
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