export const LOAN_DATE_TYPES = {
  BORROWED: 'borrowed',
  RETURN: 'return',
} as const

export type LoanDateType =
  (typeof LOAN_DATE_TYPES)[keyof typeof LOAN_DATE_TYPES]
