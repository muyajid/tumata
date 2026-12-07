export const UNIT_STATUSES = {
  AVAILABLE: 'Tersedia',
  DAMAGED: 'Rusak',
  IN_MAINTENANCE: 'Dalam Perawatan',
} as const

export type UnitStatus =
  (typeof UNIT_STATUSES)[keyof typeof UNIT_STATUSES]
