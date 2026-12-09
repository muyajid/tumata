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

function toApiError(body: unknown, status: number): ApiError {
  if (isApiErrorResponse(body)) {
    return new ApiError(body.message, status, body.errors ?? null)
  }
  return new ApiError(`Permintaan gagal (${status}).`, status)
}

function parseBody(text: string): unknown {
  if (!text) return null

  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

async function readResponseBody(response: Response): Promise<unknown> {
  return parseBody(await response.text())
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
    throw toApiError(body, response.status)
  }

  return body as T
}

interface ApiUploadOptions {
  method?: 'POST' | 'PATCH' | 'PUT'
  onProgress?: (percent: number) => void
}

// XHR dipakai khusus upload file karena fetch belum mendukung progress upload.
export function apiUpload<T>(
  path: string,
  formData: FormData,
  options: ApiUploadOptions = {},
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open(options.method ?? 'POST', path)
    request.withCredentials = true

    if (options.onProgress) {
      request.upload.addEventListener('progress', (event) => {
        if (!event.lengthComputable) return
        options.onProgress?.(
          Math.round((event.loaded / event.total) * 100),
        )
      })
    }

    request.addEventListener('load', () => {
      const body = parseBody(request.responseText)

      if (request.status >= 200 && request.status < 300) {
        resolve(body as T)
        return
      }

      reject(toApiError(body, request.status))
    })

    request.addEventListener('error', () => {
      reject(
        new ApiError(
          'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.',
          0,
        ),
      )
    })

    request.send(formData)
  })
}

export interface DownloadResult {
  blob: Blob
  filename: string | null
}

interface ApiDownloadOptions {
  onProgress?: (percent: number) => void
}

function parseFilename(disposition: string | null): string | null {
  if (!disposition) return null

  const match = /filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i.exec(
    disposition,
  )

  return match ? decodeURIComponent(match[1]) : null
}

// XHR dipakai khusus download file agar progress unduhan bisa ditampilkan.
export function apiDownload(
  path: string,
  options: ApiDownloadOptions = {},
): Promise<DownloadResult> {
  return new Promise<DownloadResult>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('GET', path)
    request.withCredentials = true
    request.responseType = 'blob'

    if (options.onProgress) {
      request.addEventListener('progress', (event) => {
        if (!event.lengthComputable) return
        options.onProgress?.(
          Math.round((event.loaded / event.total) * 100),
        )
      })
    }

    request.addEventListener('load', () => {
      const blob = request.response as Blob

      if (request.status >= 200 && request.status < 300) {
        resolve({
          blob,
          filename: parseFilename(
            request.getResponseHeader('Content-Disposition'),
          ),
        })
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        const body = parseBody(String(reader.result ?? ''))
        reject(toApiError(body, request.status))
      }
      reader.onerror = () => {
        reject(new ApiError(`Permintaan gagal (${request.status}).`, request.status))
      }
      reader.readAsText(blob)
    })

    request.addEventListener('error', () => {
      reject(
        new ApiError(
          'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.',
          0,
        ),
      )
    })

    request.send()
  })
}
