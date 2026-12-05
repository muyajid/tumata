import { Menu } from 'lucide-react'

interface TopbarProps {
  onOpenSidebar: () => void
}

export function Topbar({ onOpenSidebar }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 lg:hidden">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Buka menu"
        className="rounded-md p-2 text-gray-600 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="text-sm font-semibold text-gray-900">Tumata</span>
    </header>
  )
}
