import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  EllipsisVertical,
  Pencil,
  UserCheck,
  UserX,
} from 'lucide-react'

interface UserActionsMenuProps {
  isActive: boolean
  username: string
  onEdit: () => void
  onToggleStatus: () => void
}

interface MenuPosition {
  top: number
  left: number
}

const MENU_WIDTH = 168

export function UserActionsMenu({
  isActive,
  username,
  onEdit,
  onToggleStatus,
}: UserActionsMenuProps) {
  const [position, setPosition] = useState<MenuPosition | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isOpen = position !== null

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') setPosition(null)
    }

    function handleViewportChange(): void {
      setPosition(null)
    }

    document.addEventListener('keydown', handleKeyDown)
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('scroll', handleViewportChange, true)
      window.removeEventListener('resize', handleViewportChange)
    }
  }, [isOpen])

  function handleToggleMenu(): void {
    if (isOpen) {
      setPosition(null)
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return

    setPosition({
      top: rect.bottom + 4,
      left: Math.max(
        8,
        Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8),
      ),
    })
  }

  function handleAction(action: () => void): void {
    setPosition(null)
    action()
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggleMenu}
        aria-label={`Aksi untuk ${username}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="rounded-md p-2 text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
      >
        <EllipsisVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {position
        ? createPortal(
            <>
              <div
                className="fixed inset-0 z-40"
                aria-hidden="true"
                onClick={() => setPosition(null)}
              />
              <div
                role="menu"
                aria-label={`Aksi untuk ${username}`}
                style={{
                  top: position.top,
                  left: position.left,
                  width: MENU_WIDTH,
                }}
                className="fixed z-50 animate-zoom-in rounded-lg border border-gray-200 bg-white py-1 shadow-lg motion-reduce:animate-none"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleAction(onEdit)}
                  className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:outline-none motion-reduce:transition-none"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleAction(onToggleStatus)}
                  className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-sm transition-colors duration-150 focus-visible:outline-none motion-reduce:transition-none ${
                    isActive
                      ? 'text-red-600 hover:bg-red-50 focus-visible:bg-red-50'
                      : 'text-emerald-600 hover:bg-emerald-50 focus-visible:bg-emerald-50'
                  }`}
                >
                  {isActive ? (
                    <UserX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  )
}
