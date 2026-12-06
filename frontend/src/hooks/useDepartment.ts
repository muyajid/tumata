import type { Department } from '../types/department'
import { useDepartments } from './useDepartments'

interface UseDepartmentResult {
  department: Department | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useDepartment(
  departmentId: string | undefined,
): UseDepartmentResult {
  const { departments, isLoading, error, refetch } = useDepartments(true)

  const department = departmentId
    ? (departments.find((item) => item.id === departmentId) ?? null)
    : null

  return { department, isLoading, error, refetch }
}
