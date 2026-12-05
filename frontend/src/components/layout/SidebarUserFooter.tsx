import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { getErrorMessage } from '../../utils/error'
import { Alert } from '../common/Alert'
import { Button } from '../common/Button'
import { ConfirmDialog } from '../common/ConfirmDialog'

export function SidebarUserFooter() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const initial = user?.username.charAt(0).toUpperCase() ?? '?'

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true)
    setErrorMessage(null)

    try {
      await logout()
      navigate(ROUTES.LOGIN, { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsConfirmOpen(false)
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="rounded-lg bg-gray-50 p-2">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white"
        >
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {user?.username ?? '-'}
          </p>
          <p className="truncate text-xs text-gray-500">{user?.role ?? '-'}</p>
        </div>
      </div>

      {errorMessage ? (
        <Alert variant="error" className="mt-2">
          {errorMessage}
        </Alert>
      ) : null}

      <Button
        variant="secondary"
        fullWidth
        className="mt-2"
        onClick={() => setIsConfirmOpen(true)}
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Keluar
      </Button>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Keluar dari akun?"
        message="Anda akan keluar dari sesi ini dan diarahkan ke halaman login."
        confirmLabel="Keluar"
        variant="danger"
        loading={isLoggingOut}
        onConfirm={() => void handleLogout()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  )
}
