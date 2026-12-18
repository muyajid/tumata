import type { LoanDateType } from '../constant/loan-date-type'
import type { ApiSuccessResponse, PaginatedResponse } from '../types/api'
import type {
  AvailableUnit,
  CreateLoanPayload,
  CreatedLoan,
  Loan,
} from '../types/loan'
import { apiRequest, apiUpload } from './api'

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

export function getLoan(loanId: string): Promise<ApiSuccessResponse<Loan>> {
  return apiRequest<ApiSuccessResponse<Loan>>(
    `/api/loan/${encodeURIComponent(loanId)}`,
  )
}

export interface GetAvailableUnitsParams {
  itemId: string
  borrowedDate: string
  returnDate: string
}

export function getAvailableUnits({
  itemId,
  borrowedDate,
  returnDate,
}: GetAvailableUnitsParams): Promise<ApiSuccessResponse<AvailableUnit[]>> {
  const query = new URLSearchParams({
    itemId,
    borrowedDate,
    returnDate,
  })

  return apiRequest<ApiSuccessResponse<AvailableUnit[]>>(
    `/api/loan/unit-available?${query.toString()}`,
  )
}

export function createLoan(
  payload: CreateLoanPayload,
): Promise<ApiSuccessResponse<CreatedLoan>> {
  return apiRequest<ApiSuccessResponse<CreatedLoan>>('/api/loan', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function cancelLoan(
  loanId: string,
): Promise<ApiSuccessResponse<CreatedLoan>> {
  return apiRequest<ApiSuccessResponse<CreatedLoan>>(
    `/api/loan/cancel/${encodeURIComponent(loanId)}`,
    { method: 'PATCH' },
  )
}

export function approveLoan(
  loanId: string,
): Promise<ApiSuccessResponse<CreatedLoan>> {
  return apiRequest<ApiSuccessResponse<CreatedLoan>>(
    `/api/loan/approve/${encodeURIComponent(loanId)}`,
    { method: 'PATCH' },
  )
}

export function rejectLoan(
  loanId: string,
  reason: string,
): Promise<ApiSuccessResponse<CreatedLoan>> {
  return apiRequest<ApiSuccessResponse<CreatedLoan>>(
    `/api/loan/reject/${encodeURIComponent(loanId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    },
  )
}

export function handOverLoan(
  loanId: string,
): Promise<ApiSuccessResponse<CreatedLoan>> {
  return apiRequest<ApiSuccessResponse<CreatedLoan>>(
    `/api/loan/handover/${encodeURIComponent(loanId)}`,
    { method: 'PATCH' },
  )
}

export function returnLoan(
  loanId: string,
  images: File[],
  note = '',
  onProgress?: (percent: number) => void,
): Promise<ApiSuccessResponse<CreatedLoan & { images: string[] }>> {
  const formData = new FormData()
  images.forEach((image) => formData.append('images', image))
  formData.append('note', note.trim())

  return apiUpload<ApiSuccessResponse<CreatedLoan & { images: string[] }>>(
    `/api/loan/return/${encodeURIComponent(loanId)}`,
    formData,
    { method: 'PATCH', onProgress },
  )
}
