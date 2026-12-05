import type { Role } from '../constant/role'
import type { ApiSuccessResponse } from './api'
import type { DepartmentSummary } from './department'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginData {
  accessToken: string
  role: Role
}

export type LoginResponse = ApiSuccessResponse<LoginData>

export interface CurrentUser {
  id: string
  username: string
  email: string
  phone: string
  role: Role
  isActive: boolean
  department: DepartmentSummary | null
}

// Backend mengirim key `succes` (typo) pada response /auth/me.
export interface MeResponse {
  succes: true
  message: string
  data: CurrentUser
}

export interface LogoutResponse {
  success: true
  message: string
}
