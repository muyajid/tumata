import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
} from '../services/auth'
import type { CurrentUser, LoginRequest } from '../types/auth'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isActive = true

    async function restoreSession(): Promise<void> {
      try {
        const response = await getCurrentUser()
        if (isActive) setUser(response.data)
      } catch {
        if (isActive) setUser(null)
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    void restoreSession()

    return () => {
      isActive = false
    }
  }, [])

  const login = useCallback(
    async (credentials: LoginRequest): Promise<void> => {
      await loginRequest(credentials)
      const response = await getCurrentUser()
      setUser(response.data)
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
    await logoutRequest()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: user !== null,
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
