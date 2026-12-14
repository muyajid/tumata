import type { LoanDateType } from '../constant/loan-date-type'
import type { PaginatedResponse } from '../types/api'
import type { Loan } from '../types/loan'
import { apiRequest } from './api'

export interface GetLoansParams {
  page: number
  limit: number
  search?: string
  dateType?: LoanDateType
  dateFrom?: string
  dateTo?: string
}

export function getLoans({
  page,
  limit,
  search,
  dateType,
  dateFrom,
  dateTo,
}: GetLoansParams): Promise<PaginatedResponse<Loan>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  if (search) query.set('search', search)
  if (dateType) query.set('dateType', dateType)
  if (dateFrom) query.set('dateFrom', dateFrom)
  if (dateTo) query.set('dateTo', dateTo)

  return apiRequest<PaginatedResponse<Loan>>(`/api/loan?${query.toString()}`)
}
