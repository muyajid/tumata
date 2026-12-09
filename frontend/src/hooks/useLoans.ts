import { useCallback, useEffect, useState } from 'react'
import { getLoans } from '../services/loan'
import type { Pagination } from '../types/api'
import type { Loan } from '../types/loan'
import { getErrorMessage } from '../utils/error'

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

export function useLoans(page: number, limit: number): UseLoansResult {
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<LoansSnapshot | null>(null)
  const requestKey = `${page}:${limit}:${reloadKey}`

  useEffect(() => {
    let isActive = true

    getLoans({ page, limit })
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
  }, [page, limit, requestKey])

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
