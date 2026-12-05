import {
  ArrowLeftRight,
  LayoutDashboard,
  Package,
  PackageSearch,
  ShieldAlert,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ROLES } from './role'
import type { Role } from './role'
import { ROUTES } from './routes'

export interface SubMenuItem {
  label: string
  path: string
}

export interface MenuItem {
  label: string
  icon: LucideIcon
  path?: string
  description?: string
  children?: SubMenuItem[]
}

const inventoryMenu: MenuItem = {
  label: 'Inventaris',
  icon: Package,
  description: 'Barang, department, lokasi, dan arsip unit.',
  children: [
    { label: 'Barang', path: ROUTES.INVENTORY.ITEMS },
    { label: 'Department', path: ROUTES.INVENTORY.DEPARTMENTS },
    { label: 'Lokasi', path: ROUTES.INVENTORY.LOCATIONS },
    { label: 'Arsip', path: ROUTES.INVENTORY.ARCHIVE },
  ],
}

export const MENU_BY_ROLE: Record<Role, MenuItem[]> = {
  [ROLES.SUPER_ADMIN]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.DASHBOARD },
    {
      label: 'Pengguna',
      icon: Users,
      path: ROUTES.USERS,
      description: 'Kelola akun dan hak akses pengguna.',
    },
    inventoryMenu,
    {
      label: 'Peminjaman',
      icon: ArrowLeftRight,
      path: ROUTES.LOANS,
      description: 'Catat dan pantau peminjaman barang.',
    },
    {
      label: 'Laporan Kerusakan',
      icon: ShieldAlert,
      path: ROUTES.DAMAGE_REPORTS,
      description: 'Pantau laporan kerusakan dari peminjam.',
    },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.DASHBOARD },
    {
      label: 'Pengguna',
      icon: Users,
      path: ROUTES.USERS,
      description: 'Lihat data pengguna department Anda.',
    },
    inventoryMenu,
    {
      label: 'Peminjaman',
      icon: ArrowLeftRight,
      path: ROUTES.LOANS,
      description: 'Kelola peminjaman department Anda.',
    },
    {
      label: 'Laporan Kerusakan',
      icon: ShieldAlert,
      path: ROUTES.DAMAGE_REPORTS,
      description: 'Tangani laporan kerusakan department Anda.',
    },
  ],
  [ROLES.USER]: [
    { label: 'Dashboard', icon: LayoutDashboard, path: ROUTES.DASHBOARD },
    {
      label: 'Daftar Barang',
      icon: PackageSearch,
      path: ROUTES.CATALOG,
      description: 'Lihat barang yang tersedia untuk dipinjam.',
    },
    {
      label: 'Peminjaman Saya',
      icon: ArrowLeftRight,
      path: ROUTES.MY_LOANS,
      description: 'Ajukan, batalkan, atau reschedule peminjaman.',
    },
    {
      label: 'Laporan Kerusakan Saya',
      icon: ShieldAlert,
      path: ROUTES.MY_DAMAGE_REPORTS,
      description: 'Laporkan kerusakan barang yang Anda pinjam.',
    },
  ],
}
