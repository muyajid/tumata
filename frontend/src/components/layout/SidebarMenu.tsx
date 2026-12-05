import { MENU_BY_ROLE } from '../../constant/menu'
import { useAuth } from '../../hooks/useAuth'
import { SidebarMenuItem } from './SidebarMenuItem'

interface SidebarMenuProps {
  onNavigate: () => void
}

export function SidebarMenu({ onNavigate }: SidebarMenuProps) {
  const { role } = useAuth()
  const items = role ? MENU_BY_ROLE[role] : []

  return (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <SidebarMenuItem
          key={item.label}
          item={item}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  )
}
