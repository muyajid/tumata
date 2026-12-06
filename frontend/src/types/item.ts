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
