export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  FORBIDDEN: '/403',
  USERS: '/users',
  INVENTORY: {
    ITEMS: '/inventory/items',
    ITEM_DETAIL: '/inventory/items/:itemId',
    DEPARTMENTS: '/inventory/departments',
    DEPARTMENT_DETAIL: '/inventory/departments/:departmentId',
    LOCATIONS: '/inventory/locations',
    ARCHIVE: '/inventory/archive',
  },
  LOANS: '/loans',
  DAMAGE_REPORTS: '/damage-reports',
  CATALOG: '/catalog',
  MY_LOANS: '/my-loans',
  MY_DAMAGE_REPORTS: '/my-damage-reports',
} as const

export function departmentDetailPath(departmentId: string): string {
  return `/inventory/departments/${departmentId}`
}

export function itemDetailPath(itemId: string): string {
  return `/inventory/items/${itemId}`
}
