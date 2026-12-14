import { useEffect, useState } from 'react'
import { getItems } from '../services/inventory'
import type { Item } from '../types/item'
import { getErrorMessage } from '../utils/error'

const RESULT_LIMIT = 8

interface ItemSearchSnapshot {
  requestKey: string
  items: Item[]
  error: string | null
}

interface UseItemSearchResult {
  items: Item[]
  isLoading: boolean
  error: string | null
}

export function useItemSearch(
  enabled: boolean,
  search: string,
  departmentId?: string,
): UseItemSearchResult {
  const [snapshot, setSnapshot] = useState<ItemSearchSnapshot | null>(null)
  const requestKey = `${enabled}:${search}:${departmentId ?? ''}`

  useEffect(() => {
    if (!enabled) return

    let isActive = true

    getItems({
      page: 1,
      limit: RESULT_LIMIT,
      search,
      departmentId,
    })
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, items: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          items: [],
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [enabled, search, departmentId, requestKey])

  const isLoading = enabled && snapshot?.requestKey !== requestKey

  return {
    items: enabled ? (snapshot?.items ?? []) : [],
    isLoading,
    error: enabled && !isLoading ? (snapshot?.error ?? null) : null,
  }
}
