import { useCallback, useEffect, useState } from 'react'
import type { LoanDateType } from '../constant/loan-date-type'
import { getLoans } from '../services/loan'
import type { Pagination } from '../types/api'
import type { Loan } from '../types/loan'
import { getErrorMessage } from '../utils/error'

export interface UseLoansFilters {
  search?: string
  dateType?: LoanDateType
  dateFrom?: string
  dateTo?: string
}

interface LoansSnapshot {
  requestKey: string
  loans: Loan[]
  pagination: Pagination | null
  error: string | null
}

interface UseLoansResult {
  loans: Loan[]
  pagination: Pagination | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useLoans(
  page: number,
  limit: number,
  filters: UseLoansFilters = {},
): UseLoansResult {
  const { search = '', dateType, dateFrom = '', dateTo = '' } = filters
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<LoansSnapshot | null>(null)
  const requestKey = `${page}:${limit}:${search}:${dateType ?? ''}:${dateFrom}:${dateTo}:${reloadKey}`

  useEffect(() => {
    let isActive = true

    getLoans({
      page,
      limit,
      search: search || undefined,
      dateType,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    })
      .then((response) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          loans: response.data,
          pagination: response.pagination,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          loans: [],
          pagination: null,
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [page, limit, search, dateType, dateFrom, dateTo, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = snapshot?.requestKey !== requestKey

  return {
    loans: snapshot?.loans ?? [],
    pagination: snapshot?.pagination ?? null,
    isLoading,
    error: isLoading ? null : (snapshot?.error ?? null),
    refetch,
  }
}
