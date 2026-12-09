export const LOAN_STATUSES = {
  PENDING: 'Menunggu',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
  BORROWED: 'Dipinjam',
  RETURNED: 'Dikembalikan',
  CANCELLED: 'Dibatalkan',
  OVERDUE: 'Terlambat',
} as const

export type LoanStatus = (typeof LOAN_STATUSES)[keyof typeof LOAN_STATUSES]

export type LoanStatusBadgeVariant = 'amber' | 'blue' | 'green' | 'red' | 'gray'

export const LOAN_STATUS_BADGE: Record<LoanStatus, LoanStatusBadgeVariant> = {
  [LOAN_STATUSES.PENDING]: 'amber',
  [LOAN_STATUSES.APPROVED]: 'blue',
  [LOAN_STATUSES.REJECTED]: 'red',
  [LOAN_STATUSES.BORROWED]: 'green',
  [LOAN_STATUSES.RETURNED]: 'gray',
  [LOAN_STATUSES.CANCELLED]: 'gray',
  [LOAN_STATUSES.OVERDUE]: 'red',
}
