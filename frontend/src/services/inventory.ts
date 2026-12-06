import type { ApiSuccessResponse } from '../types/api'
import type { Department } from '../types/department'
import type { Location } from '../types/location'
import { apiRequest } from './api'

export function getDepartments(): Promise<ApiSuccessResponse<Department[]>> {
  return apiRequest<ApiSuccessResponse<Department[]>>(
    '/api/inventory/department',
  )
}

export interface CreateDepartmentPayload {
  name: string
  code: string
}

export function createDepartment(
  payload: CreateDepartmentPayload,
): Promise<ApiSuccessResponse<Department>> {
  return apiRequest<ApiSuccessResponse<Department>>(
    '/api/inventory/department',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export type UpdateDepartmentPayload = Partial<CreateDepartmentPayload>

export function updateDepartment(
  departmentId: string,
  payload: UpdateDepartmentPayload,
): Promise<ApiSuccessResponse<Department>> {
  return apiRequest<ApiSuccessResponse<Department>>(
    `/api/inventory/department/${departmentId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
}

export interface CreateLocationPayload {
  name: string
  code: string
  departmentId: string
}

export function createLocation(
  payload: CreateLocationPayload,
): Promise<ApiSuccessResponse<Location>> {
  return apiRequest<ApiSuccessResponse<Location>>(
    '/api/inventory/location',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export type UpdateLocationPayload = Partial<
  Pick<CreateLocationPayload, 'name' | 'code'>
>

export function updateLocation(
  locationId: string,
  payload: UpdateLocationPayload,
): Promise<ApiSuccessResponse<Location>> {
  return apiRequest<ApiSuccessResponse<Location>>(
    `/api/inventory/location/${locationId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
}

export function getLocations(
  departmentId?: string,
): Promise<ApiSuccessResponse<Location[]>> {
  const query = departmentId
    ? `?departmentId=${encodeURIComponent(departmentId)}`
    : ''

  return apiRequest<ApiSuccessResponse<Location[]>>(
    `/api/inventory/location${query}`,
  )
}
