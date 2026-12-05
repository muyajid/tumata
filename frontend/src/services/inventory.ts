import type { ApiSuccessResponse } from '../types/api'
import type { Department } from '../types/department'
import { apiRequest } from './api'

export function getDepartments(): Promise<ApiSuccessResponse<Department[]>> {
  return apiRequest<ApiSuccessResponse<Department[]>>(
    '/api/inventory/department',
  )
}
