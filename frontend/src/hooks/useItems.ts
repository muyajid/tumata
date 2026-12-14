import { useCallback, useEffect, useState } from 'react'
import { getItems } from '../services/inventory'
import type { Pagination } from '../types/api'
import type { Item } from '../types/item'
import { getErrorMessage } from '../utils/error'

export interface UseItemsFilters {
  search?: string
  departmentId?: string
  locationId?: string
}

interface ItemsSnapshot {
  requestKey: string
  items: Item[]
  pagination: Pagination | null
  error: string | null
}

interface UseItemsResult {
  items: Item[]
  pagination: Pagination | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useItems(
  page: number,
  limit: number,
  filters: UseItemsFilters = {},
): UseItemsResult {
  const { search = '', departmentId = '', locationId = '' } = filters
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<ItemsSnapshot | null>(null)
  const requestKey = `${page}:${limit}:${search}:${departmentId}:${locationId}:${reloadKey}`

  useEffect(() => {
    let isActive = true

    getItems({
      page,
      limit,
      search: search || undefined,
      departmentId: departmentId || undefined,
      locationId: locationId || undefined,
    })
      .then((response) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          items: response.data,
          pagination: response.pagination,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          items: [],
          pagination: null,
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [page, limit, search, departmentId, locationId, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = snapshot?.requestKey !== requestKey

  return {
    items: snapshot?.items ?? [],
    pagination: snapshot?.pagination ?? null,
    isLoading,
    error: isLoading ? null : (snapshot?.error ?? null),
    refetch,
  }
}
