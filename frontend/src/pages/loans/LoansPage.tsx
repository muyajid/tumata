import { useState } from 'react'
import { ArrowLeftRight, Eye, Hourglass, Search, X } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { LOAN_DATE_TYPES } from '../../constant/loan-date-type'
import type { LoanDateType } from '../../constant/loan-date-type'
import { LOAN_STATUSES, LOAN_STATUS_BADGE } from '../../constant/loan-status'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useLoans } from '../../hooks/useLoans'
import type { Loan } from '../../types/loan'
import { formatDateTime, getOverdueDuration } from '../../utils/date'
import { LoanDetailDialog } from './LoanDetailDialog'

const PAGE_LIMIT = 10

const dateTypeOptions: SelectOption[] = [
  { value: LOAN_DATE_TYPES.BORROWED, label: 'Tanggal Pinjam' },
  { value: LOAN_DATE_TYPES.RETURN, label: 'Tanggal Kembali' },
]

function UserPrefix({ username }: { username: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700"
    >
      {username.charAt(0).toUpperCase()}
    </span>
  )
}

function LoanPeriod({ loan }: { loan: Loan }) {
  const isOverdue = loan.status === LOAN_STATUSES.OVERDUE

  return (
    <div className="space-y-1.5">
      <dl className="grid grid-cols-[3.75rem_1fr] items-baseline gap-x-1.5 gap-y-1.5 text-xs">
        <dt className="text-gray-500">Pinjam</dt>
        <dd className="font-semibold whitespace-nowrap text-gray-900">
          {formatDateTime(loan.borrowedDate)}
        </dd>
        <dt className="text-gray-500">Kembali</dt>
        <dd
          className={`font-semibold whitespace-nowrap ${
            isOverdue ? 'text-red-700' : 'text-gray-900'
          }`}
        >
          {formatDateTime(loan.returnDate)}
        </dd>
      </dl>
      {isOverdue ? (
        <p className="flex items-center gap-1 text-xs font-medium whitespace-nowrap text-red-600">
          <Hourglass className="h-3.5 w-3.5" aria-hidden="true" />
          {getOverdueDuration(loan.returnDate)}
        </p>
      ) : null}
    </div>
  )
}

function LoanCard({
  loan,
  onSelect,
}: {
  loan: Loan
  onSelect: (loan: Loan) => void
}) {
  const isOverdue = loan.status === LOAN_STATUSES.OVERDUE

  return (
    <li
      className={`border-b border-gray-100 p-3 last:border-b-0 ${
        isOverdue ? 'bg-red-50/60' : ''
      }`}
    >
      <div className="divide-y divide-gray-100">
        {/* Baris 1: prefix, username, kode peminjaman, status */}
        <div className="flex items-center gap-2.5 pb-3">
          <UserPrefix username={loan.user.username} />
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

        {/* Baris 2: nama barang, kode unit di bawahnya */}
        <div className="min-w-0 py-3">
          <p className="truncate text-sm font-semibold text-gray-900">
            {loan.itemName}
          </p>
          <p className="mt-0.5 truncate font-mono text-xs text-gray-500">
            {loan.unitCode}
          </p>
        </div>

        {/* Baris 3: pinjam dan kembali */}
        <dl className="grid grid-cols-[4rem_1fr] items-baseline gap-x-3 gap-y-1.5 pt-3 text-sm">
          <dt className="text-gray-500">Pinjam</dt>
          <dd className="font-semibold whitespace-nowrap text-gray-900">
            {formatDateTime(loan.borrowedDate)}
          </dd>
          <dt className="text-gray-500">Kembali</dt>
          <dd
            className={`font-semibold whitespace-nowrap ${
              isOverdue ? 'text-red-700' : 'text-gray-900'
            }`}
          >
            {formatDateTime(loan.returnDate)}
          </dd>
        </dl>

        {isOverdue ? (
          <p className="mt-3 flex items-center gap-1 pt-3 text-xs font-medium text-red-600">
            <Hourglass className="h-3.5 w-3.5" aria-hidden="true" />
            {getOverdueDuration(loan.returnDate)}
          </p>
        ) : null}
      </div>

      <Button
        variant="secondary"
        className="mt-3 w-full"
        onClick={() => onSelect(loan)}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        Lihat detail
      </Button>
    </li>
  )
}

export function LoansPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [dateType, setDateType] = useState<LoanDateType>(
    LOAN_DATE_TYPES.BORROWED,
  )
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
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

  const hasActiveFilter =
    search !== '' || dateFrom !== '' || dateTo !== ''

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

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  return (
    <div className="space-y-3">
      <header>
        <h1 className="text-lg font-semibold text-gray-900">Peminjaman</h1>
        <p className="text-sm text-gray-500">
          Daftar peminjaman barang beserta statusnya.
        </p>
      </header>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-1.5">
            <label
              htmlFor="filter-search"
              className="block text-sm font-medium text-gray-700"
            >
              Cari peminjaman
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                id="filter-search"
                type="search"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Kode, username, atau nama barang"
                className="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-8 text-sm text-gray-900 transition-colors duration-150 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none motion-reduce:transition-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-date-type"
              className="block text-sm font-medium text-gray-700"
            >
              Jenis Tanggal
            </label>
            <Select
              id="filter-date-type"
              label="Jenis Tanggal"
              value={dateType}
              onChange={(event) => handleDateTypeChange(event.target.value)}
              options={dateTypeOptions}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-date-from"
              className="block text-sm font-medium text-gray-700"
            >
              Dari Tanggal
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => handleDateFromChange(event.target.value)}
              aria-invalid={isDateRangeInvalid ? true : undefined}
              className={`min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 transition-colors duration-150 focus:ring-2 focus:outline-none motion-reduce:transition-none ${
                isDateRangeInvalid
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/30'
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-date-to"
              className="block text-sm font-medium text-gray-700"
            >
              Sampai Tanggal
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => handleDateToChange(event.target.value)}
              aria-invalid={isDateRangeInvalid ? true : undefined}
              className={`min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-gray-900 transition-colors duration-150 focus:ring-2 focus:outline-none motion-reduce:transition-none ${
                isDateRangeInvalid
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/30'
              }`}
            />
          </div>
        </div>

        {hasActiveFilter ? (
          <Button
            variant="secondary"
            onClick={resetFilters}
            className="w-full sm:w-auto"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Reset filter
          </Button>
        ) : null}
      </div>

      {isDateRangeInvalid ? (
        <p className="text-xs text-red-600">
          Tanggal mulai tidak boleh melebihi tanggal akhir.
        </p>
      ) : null}

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
          <h2 className="text-sm font-medium text-gray-900">
            Daftar peminjaman
          </h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} peminjaman</Badge>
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
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
                  <tr>
                    <th scope="col" className="px-3 py-2">
                      Peminjaman
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Barang
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Periode
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: 5 }).map((__, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : loans.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-6">
                        <div className="flex flex-col items-center gap-1 text-center">
                          <ArrowLeftRight
                            className="h-5 w-5 text-gray-400"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-gray-900">
                            {hasActiveFilter
                              ? 'Tidak ada peminjaman yang cocok'
                              : 'Belum ada peminjaman'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {hasActiveFilter
                              ? 'Coba ubah kata kunci atau filter tanggal.'
                              : 'Data peminjaman tidak ditemukan.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    loans.map((loan) => (
                      <tr
                        key={loan.id}
                        className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                      >
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <UserPrefix username={loan.user.username} />
                            <div className="min-w-0">
                              <p className="font-medium whitespace-nowrap text-gray-900">
                                {loan.user.username}
                              </p>
                              <p className="text-xs whitespace-nowrap text-gray-500">
                                {loan.code}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          <p className="font-semibold whitespace-nowrap text-gray-900">
                            {loan.itemName}
                          </p>
                          <p className="mt-0.5 font-mono text-xs whitespace-nowrap text-gray-500">
                            {loan.unitCode}
                          </p>
                        </td>
                        <td className="px-3 py-2">
                          <LoanPeriod loan={loan} />
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant={LOAN_STATUS_BADGE[loan.status]}>
                            {loan.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedLoan(loan)}
                            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:min-h-9"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Lihat
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <li
                    key={index}
                    className="space-y-3 border-b border-gray-100 p-3 last:border-b-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 animate-pulse rounded-full bg-gray-100" />
                      <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                    </div>
                    <div className="h-4 w-48 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
                  </li>
                ))
              ) : loans.length === 0 ? (
                <li className="px-3 py-6">
                  <div className="flex flex-col items-center gap-1 text-center">
                    <ArrowLeftRight
                      className="h-5 w-5 text-gray-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-gray-900">
                      {hasActiveFilter
                        ? 'Tidak ada peminjaman yang cocok'
                        : 'Belum ada peminjaman'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {hasActiveFilter
                        ? 'Coba ubah kata kunci atau filter tanggal.'
                        : 'Data peminjaman tidak ditemukan.'}
                    </p>
                  </div>
                </li>
              ) : (
                loans.map((loan) => (
                  <LoanCard
                    key={loan.id}
                    loan={loan}
                    onSelect={setSelectedLoan}
                  />
                ))
              )}
            </ul>
          </>
        )}

        {pagination ? (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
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
    </div>
  )
}