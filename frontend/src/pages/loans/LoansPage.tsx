import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  Eye,
  Hourglass,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { LOAN_DATE_TYPES } from '../../constant/loan-date-type'
import type { LoanDateType } from '../../constant/loan-date-type'
import { LOAN_STATUSES, LOAN_STATUS_BADGE } from '../../constant/loan-status'
import { ROLES } from '../../constant/role'
import { useAuth } from '../../hooks/useAuth'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLoans } from '../../hooks/useLoans'
import { approveLoan } from '../../services/loan'
import type { Loan } from '../../types/loan'
import { formatDateTime, getOverdueDuration } from '../../utils/date'
import { getErrorMessage } from '../../utils/error'
import { CreateLoanDialog } from './CreateLoanDialog'
import { LoanDetailDialog } from './LoanDetailDialog'

const PAGE_LIMIT = 10
const TABLE_COLUMNS = 5

const dateTypeOptions: SelectOption[] = [
  { value: LOAN_DATE_TYPES.BORROWED, label: 'Tanggal Pinjam' },
  { value: LOAN_DATE_TYPES.RETURN, label: 'Tanggal Kembali' },
]

const inputBase =
  'min-h-10 w-full rounded-lg border bg-white text-sm text-gray-900 shadow-xs transition-colors duration-150 placeholder:text-gray-400 focus:ring-2 focus:outline-none motion-reduce:transition-none'

function dateInputClass(isInvalid: boolean): string {
  return `${inputBase} px-3 py-2 ${
    isInvalid
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
      : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/30'
  }`
}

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

function UserAvatar({ username }: { username: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700 ring-1 ring-blue-100"
    >
      {username.charAt(0).toUpperCase()}
    </span>
  )
}

function OverdueNote({ returnDate }: { returnDate: Loan['returnDate'] }) {
  return (
    <p className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-red-700 ring-1 ring-red-100">
      <Hourglass className="h-3 w-3" aria-hidden="true" />
      {getOverdueDuration(returnDate)}
    </p>
  )
}

function LoanPeriod({ loan }: { loan: Loan }) {
  const isOverdue = loan.status === LOAN_STATUSES.OVERDUE

  return (
    <div className="space-y-1.5">
      <dl className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-2 gap-y-1 text-xs">
        <dt className="text-gray-500">Pinjam</dt>
        <dd className="font-medium whitespace-nowrap text-gray-900">
          {formatDateTime(loan.borrowedDate)}
        </dd>
        <dt className="text-gray-500">Kembali</dt>
        <dd
          className={`font-medium whitespace-nowrap ${
            isOverdue ? 'text-red-700' : 'text-gray-900'
          }`}
        >
          {formatDateTime(loan.returnDate)}
        </dd>
      </dl>
      {isOverdue ? <OverdueNote returnDate={loan.returnDate} /> : null}
    </div>
  )
}

function EmptyState({ hasActiveFilter }: { hasActiveFilter: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100">
        <ArrowLeftRight className="h-5 w-5 text-gray-400" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-gray-900">
        {hasActiveFilter
          ? 'Tidak ada peminjaman yang cocok'
          : 'Belum ada peminjaman'}
      </p>
      <p className="max-w-xs text-sm text-gray-500">
        {hasActiveFilter
          ? 'Coba ubah kata kunci atau rentang tanggal.'
          : 'Peminjaman yang dibuat akan muncul di sini.'}
      </p>
    </div>
  )
}

/* ---------- Tampilan mobile ---------- */

function LoanCard({
  loan,
  onSelect,
  onApprove,
  isAdmin,
}: {
  loan: Loan
  onSelect: (loan: Loan) => void
  onApprove: (loan: Loan) => void
  isAdmin: boolean
}) {
  const isOverdue = loan.status === LOAN_STATUSES.OVERDUE

  return (
    <li
      className={`space-y-3 border-b border-l-4 border-b-gray-100 p-4 last:border-b-0 ${
        isOverdue ? 'border-l-red-500 bg-red-50/40' : 'border-l-transparent'
      }`}
    >
      <div className="flex items-center gap-3">
        <UserAvatar username={loan.user.username} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {loan.user.username}
          </p>
          <p className="truncate font-mono text-xs text-gray-500">
            {loan.code}
          </p>
        </div>
        <Badge variant={LOAN_STATUS_BADGE[loan.status]}>{loan.status}</Badge>
      </div>

      <div className="min-w-0 rounded-lg bg-gray-50 px-3 py-2.5">
        <p className="truncate text-sm font-semibold text-gray-900">
          {loan.itemName}
        </p>
        <p className="mt-0.5 truncate font-mono text-xs text-gray-500">
          {loan.unitCode}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-gray-500">Pinjam</dt>
          <dd className="mt-0.5 font-medium text-gray-900">
            {formatDateTime(loan.borrowedDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Kembali</dt>
          <dd
            className={`mt-0.5 font-medium ${
              isOverdue ? 'text-red-700' : 'text-gray-900'
            }`}
          >
            {formatDateTime(loan.returnDate)}
          </dd>
        </div>
      </dl>

      {isOverdue ? <OverdueNote returnDate={loan.returnDate} /> : null}

      {isAdmin ? (
        <div
          className={`flex items-center gap-2 ${
            loan.status === LOAN_STATUSES.PENDING ? '' : 'justify-end'
          }`}
        >
          {loan.status === LOAN_STATUSES.PENDING ? (
            <Button className="flex-1" onClick={() => onApprove(loan)}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Terima
            </Button>
          ) : null}
          <button
            type="button"
            onClick={() => onSelect(loan)}
            aria-label={`Lihat detail ${loan.code}`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-xs transition-colors duration-150 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => onSelect(loan)}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Lihat detail
        </Button>
      )}
    </li>
  )
}

/* ---------- Halaman ---------- */

export function LoansPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === ROLES.ADMIN

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [dateType, setDateType] = useState<LoanDateType>(
    LOAN_DATE_TYPES.BORROWED,
  )
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [loanToApprove, setLoanToApprove] = useState<Loan | null>(null)
  const [isApproving, setIsApproving] = useState(false)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)
  const debouncedSearch = useDebouncedValue(search, 300)

  const isDateRangeInvalid =
    dateFrom !== '' && dateTo !== '' && dateFrom > dateTo

  const { loans, pagination, isLoading, error, refetch } = useLoans(
    page,
    PAGE_LIMIT,
    {
      search: debouncedSearch,
      dateType,
      dateFrom: isDateRangeInvalid ? '' : dateFrom,
      dateTo: isDateRangeInvalid ? '' : dateTo,
    },
  )

  const hasActiveFilter = search !== '' || dateFrom !== '' || dateTo !== ''
  const activeFilterCount = (dateFrom !== '' ? 1 : 0) + (dateTo !== '' ? 1 : 0)

  function handleSearchChange(value: string): void {
    setSearch(value)
    setPage(1)
  }

  function handleDateTypeChange(value: string): void {
    setDateType(
      value === LOAN_DATE_TYPES.RETURN
        ? LOAN_DATE_TYPES.RETURN
        : LOAN_DATE_TYPES.BORROWED,
    )
    setPage(1)
  }

  function handleDateFromChange(value: string): void {
    setDateFrom(value)
    setPage(1)
  }

  function handleDateToChange(value: string): void {
    setDateTo(value)
    setPage(1)
  }

  function resetFilters(): void {
    setSearch('')
    setDateType(LOAN_DATE_TYPES.BORROWED)
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const closeToast = useCallback(() => setToast(null), [])

  function handleCreated(message: string): void {
    setIsCreateOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  async function handleApprove(): Promise<void> {
    if (!loanToApprove) return

    setIsApproving(true)

    try {
      const response = await approveLoan(loanToApprove.id)
      setToast({
        message: `Pengajuan ${response.data.code} diterima dengan status ${response.data.status}.`,
        variant: 'success',
      })
      refetch()
    } catch (error) {
      setToast({ message: getErrorMessage(error), variant: 'error' })
    } finally {
      setIsApproving(false)
      setLoanToApprove(null)
    }
  }

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  return (
    <div className="space-y-5">
      {/* Header halaman + aksi utama */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Peminjaman
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Daftar peminjaman barang beserta statusnya.
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah peminjaman
        </Button>
      </header>

      {/* Pencarian + filter tanggal */}
      <section
        aria-label="Filter peminjaman"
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
              placeholder="Cari kode, username, atau nama barang"
              aria-label="Cari peminjaman"
              className={`${inputBase} border-gray-300 py-2 pr-3 pl-9 focus:border-blue-500 focus:ring-blue-500/30`}
            />
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen((previous) => !previous)}
            aria-expanded={isFilterOpen}
            aria-controls="loans-filter-panel"
            aria-label="Filter tanggal"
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
            id="loans-filter-panel"
            className="mt-4 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3"
          >
            <FilterField id="filter-date-type" label="Jenis Tanggal">
              <Select
                id="filter-date-type"
                label="Jenis Tanggal"
                value={dateType}
                onChange={(event) => handleDateTypeChange(event.target.value)}
                options={dateTypeOptions}
                className="w-full"
              />
            </FilterField>

            <FilterField id="filter-date-from" label="Dari Tanggal">
              <input
                id="filter-date-from"
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(event) => handleDateFromChange(event.target.value)}
                aria-invalid={isDateRangeInvalid ? true : undefined}
                className={dateInputClass(isDateRangeInvalid)}
              />
            </FilterField>

            <FilterField id="filter-date-to" label="Sampai Tanggal">
              <input
                id="filter-date-to"
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(event) => handleDateToChange(event.target.value)}
                aria-invalid={isDateRangeInvalid ? true : undefined}
                className={dateInputClass(isDateRangeInvalid)}
              />
            </FilterField>
          </div>
        ) : null}

        {isDateRangeInvalid ? (
          <p role="alert" className="mt-3 text-xs text-red-600">
            Tanggal mulai tidak boleh melebihi tanggal akhir.
          </p>
        ) : null}
      </section>

      {/* Daftar */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-gray-900">
            Daftar peminjaman
          </h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} peminjaman</Badge>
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
                      Peminjam
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Barang
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Periode
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Status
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
                  ) : loans.length === 0 ? (
                    <tr>
                      <td colSpan={TABLE_COLUMNS}>
                        <EmptyState hasActiveFilter={hasActiveFilter} />
                      </td>
                    </tr>
                  ) : (
                    loans.map((loan) => {
                      const isOverdue = loan.status === LOAN_STATUSES.OVERDUE

                      return (
                        <tr
                          key={loan.id}
                          className={`transition-colors duration-150 motion-reduce:transition-none ${
                            isOverdue
                              ? 'bg-red-50/40 hover:bg-red-50/70'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <td
                            className={`border-l-4 px-4 py-3 align-middle ${
                              isOverdue
                                ? 'border-l-red-500'
                                : 'border-l-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <UserAvatar username={loan.user.username} />
                              <div className="min-w-0">
                                <p className="font-medium whitespace-nowrap text-gray-900">
                                  {loan.user.username}
                                </p>
                                <p className="font-mono text-xs whitespace-nowrap text-gray-500">
                                  {loan.code}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 align-middle">
                            <p className="font-semibold whitespace-nowrap text-gray-900">
                              {loan.itemName}
                            </p>
                            <p className="mt-0.5 font-mono text-xs whitespace-nowrap text-gray-500">
                              {loan.unitCode}
                            </p>
                          </td>
                          <td className="px-4 py-3 align-middle">
                            <LoanPeriod loan={loan} />
                          </td>
                          <td className="px-4 py-3 align-middle">
                            <Badge variant={LOAN_STATUS_BADGE[loan.status]}>
                              {loan.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right align-middle">
                            <div className="flex items-center justify-end gap-2">
                              {isAdmin &&
                              loan.status === LOAN_STATUSES.PENDING ? (
                                <button
                                  type="button"
                                  onClick={() => setLoanToApprove(loan)}
                                  className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-xs transition-colors duration-150 hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
                                >
                                  <Check
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  Terima
                                  <span className="sr-only">
                                    pengajuan {loan.code}
                                  </span>
                                </button>
                              ) : null}

                              {isAdmin ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedLoan(loan)}
                                  aria-label={`Lihat detail ${loan.code}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 shadow-xs transition-colors duration-150 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
                                >
                                  <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setSelectedLoan(loan)}
                                  className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-xs transition-colors duration-150 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
                                >
                                  <Eye
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  Lihat
                                  <span className="sr-only">
                                    detail {loan.code}
                                  </span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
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
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                    </div>
                    <div className="h-12 w-full animate-pulse rounded-lg bg-gray-100" />
                    <div className="h-4 w-48 animate-pulse rounded bg-gray-100" />
                  </li>
                ))
              ) : loans.length === 0 ? (
                <li>
                  <EmptyState hasActiveFilter={hasActiveFilter} />
                </li>
              ) : (
                loans.map((loan) => (
                  <LoanCard
                    key={loan.id}
                    loan={loan}
                    onSelect={setSelectedLoan}
                    onApprove={setLoanToApprove}
                    isAdmin={isAdmin}
                  />
                ))
              )}
            </ul>
          </>
        )}

        {pagination ? (
          <div className="flex flex-col gap-3 border-t border-gray-200 bg-gray-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Menampilkan {startItem}–{endItem} dari {pagination.total}{' '}
              peminjaman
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

      {selectedLoan ? (
        <LoanDetailDialog
          key={selectedLoan.id}
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
        />
      ) : null}

      {isCreateOpen ? (
        <CreateLoanDialog
          open
          onClose={() => setIsCreateOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}

      <ConfirmDialog
        open={loanToApprove !== null}
        title="Terima pengajuan peminjaman?"
        confirmLabel="Ya, terima"
        loading={isApproving}
        onConfirm={() => void handleApprove()}
        onCancel={() => {
          if (!isApproving) setLoanToApprove(null)
        }}
        message={
          loanToApprove ? (
            <div className="space-y-1.5">
              <p>
                Pengajuan{' '}
                <span className="font-mono font-medium">
                  {loanToApprove.code}
                </span>{' '}
                akan disetujui.
              </p>
              <p className="text-gray-600">
                {loanToApprove.user.username} · {loanToApprove.itemName} (
                {loanToApprove.unitCode})
              </p>
            </div>
          ) : null
        }
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />
    </div>
  )
}