import type { ApiSuccessResponse, PaginatedResponse } from '../types/api'
import type { Department } from '../types/department'
import type {
  ImportItemsResult,
  Item,
  ItemDetail,
  UnitImageResult,
  UpdatedItem,
} from '../types/item'
import type { Location } from '../types/location'
import { apiDownload, apiRequest, apiUpload } from './api'
import type { DownloadResult } from './api'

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

export interface GetItemsParams {
  page: number
  limit: number
  search?: string
  departmentId?: string
  locationId?: string
}

export function getItems({
  page,
  limit,
  search,
  departmentId,
  locationId,
}: GetItemsParams): Promise<PaginatedResponse<Item>> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  if (search) query.set('search', search)
  if (departmentId) query.set('departmentId', departmentId)
  if (locationId) query.set('locationId', locationId)

  return apiRequest<PaginatedResponse<Item>>(
    `/api/inventory/item?${query.toString()}`,
  )
}

export function getItemById(
  itemId: string,
): Promise<ApiSuccessResponse<ItemDetail>> {
  return apiRequest<ApiSuccessResponse<ItemDetail>>(
    `/api/inventory/item/${itemId}`,
  )
}

export interface CreateItemPayload {
  name: string
  departmentId: string
  locationId: string
  procurementYear: number
  quantity: number
}

export function createItem(
  payload: CreateItemPayload,
): Promise<ApiSuccessResponse<Item>> {
  return apiRequest<ApiSuccessResponse<Item>>('/api/inventory/item', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export type UpdateItemPayload = Partial<Omit<CreateItemPayload, 'quantity'>> & {
  description?: string
}

export function updateItem(
  itemId: string,
  payload: UpdateItemPayload,
): Promise<ApiSuccessResponse<UpdatedItem>> {
  return apiRequest<ApiSuccessResponse<UpdatedItem>>(
    `/api/inventory/item/${itemId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  )
}

export function importItems(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<ApiSuccessResponse<ImportItemsResult>> {
  const formData = new FormData()
  formData.append('xlsx_file', file)

  return apiUpload<ApiSuccessResponse<ImportItemsResult>>(
    '/api/inventory/items/import',
    formData,
    { onProgress },
  )
}

export function exportItems(
  {
    departmentCode,
    locationCode,
  }: {
    departmentCode?: string
    locationCode?: string
  } = {},
  onProgress?: (percent: number) => void,
): Promise<DownloadResult> {
  const query = new URLSearchParams()

  if (departmentCode) query.set('departmentCode', departmentCode)
  if (locationCode) query.set('locationCode', locationCode)

  const queryString = query.toString()

  return apiDownload(
    `/api/inventory/items/export${queryString ? `?${queryString}` : ''}`,
    { onProgress },
  )
}

export function updateUnitImage(
  unitId: string,
  image: File,
  onProgress?: (percent: number) => void,
): Promise<ApiSuccessResponse<UnitImageResult>> {
  const formData = new FormData()
  formData.append('img', image)

  return apiUpload<ApiSuccessResponse<UnitImageResult>>(
    `/api/inventory/unit/${unitId}`,
    formData,
    { method: 'PATCH', onProgress },
  )
}
