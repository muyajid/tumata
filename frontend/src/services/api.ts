import type { ApiErrorResponse } from '../types/api'

export class ApiError extends Error {
  readonly status: number
  readonly errors: ApiErrorResponse['errors']

  constructor(
    message: string,
    status: number,
    errors: ApiErrorResponse['errors'] = null,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value &&
    typeof value.message === 'string'
  )
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const { headers, ...rest } = options
  const isFormData = rest.body instanceof FormData

  const mergedHeaders: Record<string, string> = isFormData
    ? {}
    : { 'Content-Type': 'application/json' }

  if (headers) {
    new Headers(headers).forEach((value, key) => {
      mergedHeaders[key] = value
    })
  }

  const response = await fetch(path, {
    credentials: 'include',
    ...rest,
    headers: mergedHeaders,
  })

  const body = await readResponseBody(response)

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiError(body.message, response.status, body.errors ?? null)
    }
    throw new ApiError(`Permintaan gagal (${response.status}).`, response.status)
  }

  return body as T
}
