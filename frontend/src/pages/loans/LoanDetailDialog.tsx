import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { LOAN_STATUSES, LOAN_STATUS_BADGE } from '../../constant/loan-status'
import type { Loan } from '../../types/loan'
import { formatDateTime, getOverdueDuration } from '../../utils/date'

interface LoanDetailDialogProps {
  loan: Loan
  onClose: () => void
}

export function LoanDetailDialog({ loan, onClose }: LoanDetailDialogProps) {
  return (
    <Modal
      open
      title={`Detail ${loan.code}`}
      onClose={onClose}
      size="md"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={LOAN_STATUS_BADGE[loan.status]}>{loan.status}</Badge>
          <span className="text-xs text-gray-500">
            Dibuat {formatDateTime(loan.createdAt)}
          </span>
        </div>

        {loan.status === LOAN_STATUSES.OVERDUE ? (
          <p className="text-xs font-medium text-red-600">
            {getOverdueDuration(loan.returnDate)}
          </p>
        ) : null}

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs text-gray-500">Peminjam</dt>
            <dd className="truncate font-medium text-gray-900">
              {loan.user.username}
            </dd>
            <dd className="truncate text-xs text-gray-500">
              {loan.user.email}
            </dd>
            <dd className="text-xs text-gray-500">{loan.user.phone}</dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs text-gray-500">Barang</dt>
            <dd className="truncate font-medium text-gray-900">
              {loan.itemName}
            </dd>
            <dd className="text-xs text-gray-500">Unit {loan.unitCode}</dd>
          </div>

          <div>
            <dt className="text-xs text-gray-500">Periode pinjam</dt>
            <dd className="font-medium text-gray-900">
              {formatDateTime(loan.borrowedDate)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-gray-500">Batas kembali</dt>
            <dd className="font-medium text-gray-900">
              {formatDateTime(loan.returnDate)}
            </dd>
          </div>

          {loan.actualReturnDate ? (
            <div>
              <dt className="text-xs text-gray-500">Dikembalikan pada</dt>
              <dd className="font-medium text-gray-900">
                {formatDateTime(loan.actualReturnDate)}
              </dd>
            </div>
          ) : null}

          {loan.purpose ? (
            <div className="sm:col-span-2">
              <dt className="text-xs text-gray-500">Tujuan peminjaman</dt>
              <dd className="text-gray-900">{loan.purpose}</dd>
            </div>
          ) : null}

          {loan.rejectedReason ? (
            <div className="sm:col-span-2">
              <dt className="text-xs text-gray-500">Alasan ditolak</dt>
              <dd className="text-red-600">{loan.rejectedReason}</dd>
            </div>
          ) : null}
        </dl>
      </div>
    </Modal>
  )
}
