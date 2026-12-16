export const UNIT_STATUSES = {
  AVAILABLE: 'Tersedia',
  DAMAGED: 'Rusak',
  IN_MAINTENANCE: 'Dalam Perawatan',
} as const

export type UnitStatus =
  (typeof UNIT_STATUSES)[keyof typeof UNIT_STATUSES]

export type UnitStatusBadgeVariant = 'green' | 'red' | 'amber'

export const UNIT_STATUS_BADGE: Record<UnitStatus, UnitStatusBadgeVariant> = {
  [UNIT_STATUSES.AVAILABLE]: 'green',
  [UNIT_STATUSES.DAMAGED]: 'red',
  [UNIT_STATUSES.IN_MAINTENANCE]: 'amber',
}
