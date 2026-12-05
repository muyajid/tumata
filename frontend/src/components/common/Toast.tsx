import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export type ToastVariant = 'success' | 'error'

interface ToastProps {
  message: string | null
  variant?: ToastVariant
  onClose: () => void
  autoHideMs?: number
}

const variantClasses: Record<ToastVariant, string> = {
  success: 'border-emerald-200 text-emerald-700',
  error: 'border-red-200 text-red-700',
}

export function Toast({
  message,
  variant = 'success',
  onClose,
  autoHideMs = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!message) return

    const timer = window.setTimeout(onClose, autoHideMs)
    return () => window.clearTimeout(timer)
  }, [message, onClose, autoHideMs])

  if (!message) return null

  const Icon = variant === 'error' ? AlertCircle : CheckCircle2

  return (
    <div
      role="status"
      className={`fixed right-3 bottom-3 z-50 flex w-full max-w-sm animate-fade-in items-start gap-2 rounded-lg border bg-white p-3 shadow-lg motion-reduce:animate-none ${variantClasses[variant]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-sm text-gray-900">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="rounded-md p-1 text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
