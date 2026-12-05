import type {
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  MeResponse,
} from '../types/auth'
import { apiRequest } from './api'

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getCurrentUser(): Promise<MeResponse> {
  return apiRequest<MeResponse>('/api/auth/me')
}

export function logout(): Promise<LogoutResponse> {
  return apiRequest<LogoutResponse>('/api/auth/logout', { method: 'POST' })
}
