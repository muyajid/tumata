import type { PaginatedResponse } from '../types/api'
import type { Loan } from '../types/loan'
import { apiRequest } from './api'

export interface GetLoansParams {
  page: number
  limit: number
}

export function getLoans({
  page,
  limit,
}: GetLoansParams): Promise<PaginatedResponse<Loan>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  return apiRequest<PaginatedResponse<Loan>>(`/api/loan?${query.toString()}`)
}
