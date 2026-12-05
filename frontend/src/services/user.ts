import type { Role } from '../constant/role'
import type { ApiSuccessResponse, PaginatedResponse } from '../types/api'
import type { CreatedUser, UpdatedUser, User } from '../types/user'
import { apiRequest } from './api'

export interface GetUsersParams {
  page: number
  limit: number
  search?: string
  role?: Role
  departmentId?: string
}

export function getUsers({
  page,
  limit,
  search,
  role,
  departmentId,
}: GetUsersParams): Promise<PaginatedResponse<User>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  if (search) query.set('search', search)
  if (role) query.set('role', role)
  if (departmentId) query.set('departmentId', departmentId)

  return apiRequest<PaginatedResponse<User>>(`/api/user?${query.toString()}`)
}

export interface CreateUserPayload {
  username: string
  email: string
  phone: string
  role: Role
  departmentId?: string
}

export function createUser(
  payload: CreateUserPayload,
): Promise<ApiSuccessResponse<CreatedUser>> {
  return apiRequest<ApiSuccessResponse<CreatedUser>>('/api/user', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export interface UpdateUserPayload {
  username?: string
  email?: string
  phone?: string
  role?: Role
  departmentId?: string | null
}

export function updateUser(
  id: string,
  payload: UpdateUserPayload,
): Promise<ApiSuccessResponse<UpdatedUser>> {
  return apiRequest<ApiSuccessResponse<UpdatedUser>>(`/api/user/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}
