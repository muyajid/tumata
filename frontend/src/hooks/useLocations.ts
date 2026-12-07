import { useCallback, useEffect, useState } from 'react'
import { getLocations } from '../services/inventory'
import type { Location } from '../types/location'
import { getErrorMessage } from '../utils/error'

interface LocationsSnapshot {
  requestKey: string
  locations: Location[]
  error: string | null
}

interface UseLocationsResult {
  locations: Location[]
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useLocations(enabled: boolean): UseLocationsResult {
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<LocationsSnapshot | null>(null)
  const requestKey = `${enabled}:${reloadKey}`

  useEffect(() => {
    if (!enabled) return

    let isActive = true

    getLocations()
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, locations: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          locations: [],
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
    locations: snapshot?.locations ?? [],
    isLoading,
    error: enabled && !isLoading ? (snapshot?.error ?? null) : null,
    refetch,
  }
}
