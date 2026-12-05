import { Package, X } from 'lucide-react'
import { SidebarMenu } from './SidebarMenu'
import { SidebarUserFooter } from './SidebarUserFooter'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <aside
      aria-label="Menu utama"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white transition-transform duration-200 ease-out motion-reduce:transition-none lg:static lg:translate-x-0 lg:transition-none ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center gap-2 border-b border-gray-200 px-3 py-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Package className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-gray-900">Tumata</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="ml-auto rounded-md p-1.5 text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        <SidebarMenu onNavigate={onClose} />
      </nav>

      <div className="border-t border-gray-200 p-2">
        <SidebarUserFooter />
      </div>
    </aside>
  )
}
