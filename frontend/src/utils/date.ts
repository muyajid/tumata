export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function getOverdueDuration(returnDate: string): string {
  const due = new Date(returnDate).getTime()
  if (Number.isNaN(due)) return 'Terlambat'

  const diffMs = Date.now() - due
  if (diffMs <= 0) return 'Terlambat'

  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000))
  const hours = Math.floor(
    (diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000),
  )

  if (days > 0) return `Terlambat ${days} hari`
  if (hours > 0) return `Terlambat ${hours} jam`
  return 'Terlambat kurang dari 1 jam'
}

export function isPastDateTime(value: string): boolean {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false

  const now = new Date()
  now.setSeconds(0, 0)

  return date.getTime() < now.getTime()
}

export function dateTimeLocalToIso(value: string): string | null {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toISOString()
}

export function toDateTimeLocalValue(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
