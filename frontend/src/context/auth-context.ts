import { createContext } from 'react'
import type { Role } from '../constant/role'
import type { CurrentUser, LoginRequest } from '../types/auth'

export interface AuthContextValue {
  user: CurrentUser | null
  role: Role | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
