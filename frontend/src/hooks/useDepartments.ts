import { useCallback, useEffect, useState } from 'react'
import { getDepartments } from '../services/inventory'
import type { Department } from '../types/department'
import { getErrorMessage } from '../utils/error'

interface DepartmentsSnapshot {
  requestKey: string
  departments: Department[]
  error: string | null
}

interface UseDepartmentsResult {
  departments: Department[]
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useDepartments(enabled: boolean): UseDepartmentsResult {
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<DepartmentsSnapshot | null>(null)
  const requestKey = `${enabled}:${reloadKey}`

  useEffect(() => {
    if (!enabled) return

    let isActive = true

    getDepartments()
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, departments: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          departments: [],
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [enabled, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = enabled && snapshot?.requestKey !== requestKey

  return {
    departments: snapshot?.departments ?? [],
    isLoading,
    error: enabled && !isLoading ? (snapshot?.error ?? null) : null,
    refetch,
  }
}
