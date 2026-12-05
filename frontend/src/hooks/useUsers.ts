import { useCallback, useEffect, useState } from 'react'
import type { Role } from '../constant/role'
import { getUsers } from '../services/user'
import type { Pagination } from '../types/api'
import type { User } from '../types/user'
import { getErrorMessage } from '../utils/error'

export interface UseUsersFilters {
  search?: string
  role?: Role | ''
  departmentId?: string
}

interface UsersSnapshot {
  requestKey: string
  users: User[]
  pagination: Pagination | null
  error: string | null
}

interface UseUsersResult {
  users: User[]
  pagination: Pagination | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useUsers(
  page: number,
  limit: number,
  filters: UseUsersFilters = {},
): UseUsersResult {
  const { search = '', role = '', departmentId = '' } = filters
  const [reloadKey, setReloadKey] = useState(0)
  const [snapshot, setSnapshot] = useState<UsersSnapshot | null>(null)
  const requestKey = `${page}:${limit}:${search}:${role}:${departmentId}:${reloadKey}`

  useEffect(() => {
    let isActive = true

    getUsers({
      page,
      limit,
      search: search || undefined,
      role: role || undefined,
      departmentId: departmentId || undefined,
    })
      .then((response) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          users: response.data,
          pagination: response.pagination,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          users: [],
          pagination: null,
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [page, limit, search, role, departmentId, requestKey])

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const isLoading = snapshot?.requestKey !== requestKey

  return {
    users: snapshot?.users ?? [],
    pagination: snapshot?.pagination ?? null,
    isLoading,
    error: isLoading ? null : (snapshot?.error ?? null),
    refetch,
  }
}
