import { useEffect, useState } from 'react'
import { Bell, Menu } from 'lucide-react'

interface TopbarProps {
  onOpenSidebar: () => void
}

export function Topbar({ onOpenSidebar }: TopbarProps) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false)

  useEffect(() => {
    if (!isNotificationOpen) return

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') setIsNotificationOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isNotificationOpen])

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Buka menu"
        className="rounded-md p-2 text-gray-600 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="text-sm font-semibold text-gray-900 lg:hidden">
        Tumata
      </span>

      <div className="relative ml-auto">
        <button
          type="button"
          onClick={() => setIsNotificationOpen((open) => !open)}
          aria-label="Notifikasi"
          aria-expanded={isNotificationOpen}
          className="rounded-md p-2 text-gray-600 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
        </button>

        {isNotificationOpen ? (
          <>
            <div
              className="fixed inset-0 z-10"
              aria-hidden="true"
              onClick={() => setIsNotificationOpen(false)}
            />
            <div className="absolute top-full right-0 z-20 mt-1 w-64 animate-zoom-in rounded-lg border border-gray-200 bg-white p-3 shadow-lg motion-reduce:animate-none">
              <p className="text-sm font-medium text-gray-900">Notifikasi</p>
              <p className="mt-0.5 text-xs text-gray-500">
                Belum ada notifikasi. Fitur notifikasi akan datang.
              </p>
            </div>
          </>
        ) : null}
      </div>
    </header>
  )
}
