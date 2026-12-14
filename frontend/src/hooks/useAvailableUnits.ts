import { useCallback, useEffect, useState } from 'react'
import { getAvailableUnits } from '../services/loan'
import type { AvailableUnit } from '../types/loan'
import { getErrorMessage } from '../utils/error'

interface AvailableUnitsSnapshot {
  requestKey: string
  units: AvailableUnit[]
  error: string | null
}

interface UseAvailableUnitsResult {
  units: AvailableUnit[]
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useAvailableUnits(
  enabled: boolean,
  itemId: string,
  borrowedDate: string,
  returnDate: string,
): UseAvailableUnitsResult {
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<AvailableUnitsSnapshot | null>(null)
  const requestKey = `${enabled}:${itemId}:${borrowedDate}:${returnDate}:${reloadKey}`

  useEffect(() => {
    if (!enabled) return

    let isActive = true

    getAvailableUnits({ itemId, borrowedDate, returnDate })
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, units: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          units: [],
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [enabled, itemId, borrowedDate, returnDate, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = enabled && snapshot?.requestKey !== requestKey

  return {
    units: enabled ? (snapshot?.units ?? []) : [],
    isLoading,
    error: enabled && !isLoading ? (snapshot?.error ?? null) : null,
    refetch,
  }
}
