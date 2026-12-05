import type { DepartmentSummary } from './department'

export interface Location {
  id: string
  name: string
  code: string
  department?: DepartmentSummary | null
}
