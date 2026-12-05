import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import type { MenuItem } from '../../constant/menu'

interface SidebarMenuItemProps {
  item: MenuItem
  onNavigate: () => void
}

const linkBase =
  'flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none'
const inactiveClasses = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
const activeClasses = 'bg-blue-50 font-medium text-blue-700'

export function SidebarMenuItem({ item, onNavigate }: SidebarMenuItemProps) {
  const location = useLocation()
  const [isExpanded, setIsExpanded] = useState(false)
  const Icon = item.icon
  const hasChildren = Boolean(item.children?.length)
  const isChildActive =
    item.children?.some(
      (child) =>
        location.pathname === child.path ||
        location.pathname.startsWith(`${child.path}/`),
    ) ?? false
  const showChildren = isExpanded || isChildActive

  if (!hasChildren && item.path) {
    return (
      <li>
        <NavLink
          to={item.path}
          end={item.path === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `${linkBase} ${isActive ? activeClasses : inactiveClasses}`
          }
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </NavLink>
      </li>
    )
  }

  return (
    <li>
      <button
        type="button"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        aria-expanded={showChildren}
        className={`${linkBase} w-full ${isChildActive ? activeClasses : inactiveClasses}`}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">{item.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
            showChildren ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {showChildren ? (
        <ul className="mt-0.5 ml-4 space-y-0.5 border-l border-gray-200 pl-2">
          {item.children?.map((child) => (
            <li key={child.path}>
              <NavLink
                to={child.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-9 items-center rounded-lg px-2.5 py-1.5 text-sm transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none ${
                    isActive ? activeClasses : inactiveClasses
                  }`
                }
              >
                {child.label}
              </NavLink>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}
