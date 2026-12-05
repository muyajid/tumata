import type { LucideIcon } from 'lucide-react'

interface PlaceholderPageProps {
  title: string
  description: string
  icon: LucideIcon
}

export function PlaceholderPage({
  title,
  description,
  icon: Icon,
}: PlaceholderPageProps) {
  return (
    <div className="space-y-3">
      <header>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500">{description}</p>
      </header>

      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-gray-900">
          Halaman belum tersedia
        </p>
        <p className="max-w-md text-xs text-gray-500">
          Fitur ini akan dibangun pada tahap pengembangan berikutnya sesuai
          urutan di AGENTS.md.
        </p>
      </div>
    </div>
  )
}
