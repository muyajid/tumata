export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  USER: 'User',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

export function isRole(value: string): value is Role {
  return Object.values(ROLES).some((role) => role === value)
}
