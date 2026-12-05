export interface ApiFieldError {
  field?: string
  message: string
}

export interface ApiSuccessResponse<T> {
  success: true
  message: string
  data: T
}

export interface ApiErrorResponse {
  success: false
  message: string
  errors?: ApiFieldError[] | null
}

export interface Pagination {
  page: number
  nextPage: number | null
  limit: number
  skip: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  success: true
  message: string
  data: T[]
  pagination: Pagination
}
