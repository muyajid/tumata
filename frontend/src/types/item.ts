import type { UnitStatus } from '../constant/unit-status'
import type { DepartmentSummary } from './department'
import type { Location } from './location'

export interface Item {
  id: string
  code: string
  name: string
  department: DepartmentSummary
  location: Pick<Location, 'id' | 'name' | 'code'>
  procurementYear: number
  description: string | null
  quantity?: number
  createdAt?: string
}

export interface ItemUnit {
  id: string
  code: string
  imgUrl: string | null
  status: UnitStatus
  isArchived: boolean
}

export interface ItemDetail extends Omit<Item, 'quantity' | 'createdAt'> {
  createdAt: string
  updatedAt: string
  units: ItemUnit[]
}

// Response PATCH /api/inventory/item/:id hanya berisi field yang dikirim.
export interface UpdatedItem {
  name?: string
  departmentId?: string
  locationId?: string
  procurementYear?: number
  description?: string
  updatedAt: string
}

export interface SkippedItem {
  row: number
  name: string
  reason: string
}

export interface ImportItemsResult {
  totalData: number
  created: number
  skipped: number
  skippedItem: SkippedItem[]
}

export interface UnitImageResult {
  imgUrl: string
  updatedAt: string
}
