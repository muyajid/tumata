import { ApiError } from '../services/api'

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.'
}
