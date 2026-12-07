import { useCallback, useEffect, useState } from 'react'
import { getItemById } from '../services/inventory'
import type { ItemDetail } from '../types/item'
import { getErrorMessage } from '../utils/error'

interface ItemSnapshot {
  requestKey: string
  item: ItemDetail | null
  error: string | null
}

interface UseItemResult {
  item: ItemDetail | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useItem(itemId: string | undefined): UseItemResult {
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<ItemSnapshot | null>(null)
  const requestKey = `${itemId ?? ''}:${reloadKey}`

  useEffect(() => {
    if (!itemId) return

    let isActive = true

    getItemById(itemId)
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, item: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          item: null,
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [itemId, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = Boolean(itemId) && snapshot?.requestKey !== requestKey

  return {
    item: snapshot?.item ?? null,
    isLoading,
    error: isLoading ? null : (snapshot?.error ?? null),
    refetch,
  }
}
