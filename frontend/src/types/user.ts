import type { Role } from '../constant/role'
import type { DepartmentSummary } from './department'

export interface User {
  id: string
  username: string
  email: string
  phone: string
  role: Role
  isActive: boolean
  department: DepartmentSummary | null
}

// Response POST /api/user tidak mengembalikan isActive.
export interface CreatedUser {
  id: string
  username: string
  email: string
  phone: string
  role: Role
  department: DepartmentSummary | null
}

// Response PATCH /api/user/:id hanya berisi field yang dikirim + updatedAt.
export interface UpdatedUser {
  id: string
  username?: string
  email?: string
  phone?: string
  role?: Role
  departmentId?: string | null
  updatedAt: string
}

export interface UserStatusResult {
  isActive: boolean
  updatedAt: string
}

export interface SkippedUser {
  row: number
  username: string
  reason: string
}

export interface ImportUsersResult {
  totalData: number
  created: number
  skipped: number
  skippedUsers: SkippedUser[]
}
