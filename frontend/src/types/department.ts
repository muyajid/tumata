import type { Location } from './location'

export interface DepartmentSummary {
  id: string
  name: string
  code: string
}

export interface Department {
  id: string
  name: string
  code: string
  locations?: Location[]
}
