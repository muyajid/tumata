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
