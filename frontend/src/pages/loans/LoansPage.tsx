import { useState } from 'react'
import { ArrowLeftRight, Eye, Hourglass } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Pagination } from '../../components/common/Pagination'
import { LOAN_STATUSES, LOAN_STATUS_BADGE } from '../../constant/loan-status'
import { useLoans } from '../../hooks/useLoans'
import type { Loan } from '../../types/loan'
import { formatDateTime, getOverdueDuration } from '../../utils/date'
import { LoanDetailDialog } from './LoanDetailDialog'

const PAGE_LIMIT = 10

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
  return (
    <div className="space-y-0.5 text-xs text-gray-600">
      <p className="whitespace-nowrap">
        Pinjam: {formatDateTime(loan.borrowedDate)}
      </p>
      <p className="whitespace-nowrap">
        Kembali: {formatDateTime(loan.returnDate)}
      </p>
      {loan.status === LOAN_STATUSES.OVERDUE ? (
        <p className="font-medium whitespace-nowrap text-red-600">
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

        {/* Baris 2: nama barang dan kode unit */}
        <div className="flex items-center justify-between gap-2 py-3">
          <p className="min-w-0 truncate text-sm font-medium text-gray-900">
            {loan.itemName}
          </p>
          <span className="shrink-0 rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-600">
            {loan.unitCode}
          </span>
        </div>

        {/* Baris 3: pinjam dan kembali */}
        <dl className="grid grid-cols-[3.5rem_1fr] gap-x-2 gap-y-1 pt-3 text-sm">
          <dt className="text-gray-400">Pinjam</dt>
          <dd className="whitespace-nowrap text-gray-900">
            {formatDateTime(loan.borrowedDate)}
          </dd>
          <dt className="text-gray-400">Kembali</dt>
          <dd
            className={`whitespace-nowrap ${
              isOverdue ? 'text-red-700' : 'text-gray-900'
            }`}
          >
            {formatDateTime(loan.returnDate)}
          </dd>
          {isOverdue ? (
            <dd className="col-span-2 mt-0.5 flex items-center gap-1 text-xs font-medium text-red-600">
              <Hourglass className="h-3.5 w-3.5" aria-hidden="true" />
              {getOverdueDuration(loan.returnDate)}
            </dd>
          ) : null}
        </dl>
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
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const { loans, pagination, isLoading, error, refetch } = useLoans(
    page,
    PAGE_LIMIT,
  )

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
                            Belum ada peminjaman
                          </p>
                          <p className="text-xs text-gray-500">
                            Data peminjaman tidak ditemukan.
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
                          <p className="whitespace-nowrap text-gray-900">
                            {loan.itemName}
                          </p>
                          <p className="text-xs whitespace-nowrap text-gray-500">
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
                      Belum ada peminjaman
                    </p>
                    <p className="text-xs text-gray-500">
                      Data peminjaman tidak ditemukan.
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