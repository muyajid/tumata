import { useEffect, useState } from 'react'
import { ROLES } from '../constant/role'
import { getUsers } from '../services/user'
import type { User } from '../types/user'
import { getErrorMessage } from '../utils/error'

const RESULT_LIMIT = 8

interface UserSearchSnapshot {
  requestKey: string
  users: User[]
  error: string | null
}

interface UseUserSearchResult {
  users: User[]
  isLoading: boolean
  error: string | null
}

export function useUserSearch(
  enabled: boolean,
  search: string,
): UseUserSearchResult {
  const [snapshot, setSnapshot] = useState<UserSearchSnapshot | null>(null)
  const requestKey = `${enabled}:${search}`

  useEffect(() => {
    if (!enabled) return

    let isActive = true

    getUsers({
      page: 1,
      limit: RESULT_LIMIT,
      search,
      role: ROLES.USER,
    })
      .then((response) => {
        if (!isActive) return
        setSnapshot({ requestKey, users: response.data, error: null })
      })
      .catch((error: unknown) => {
        if (!isActive) return
        setSnapshot({
          requestKey,
          users: [],
          error: getErrorMessage(error),
        })
      })

    return () => {
      isActive = false
    }
  }, [enabled, search, requestKey])

  const isLoading = enabled && snapshot?.requestKey !== requestKey

  return {
    users: enabled ? (snapshot?.users ?? []) : [],
    isLoading,
    error: enabled && !isLoading ? (snapshot?.error ?? null) : null,
  }
}
