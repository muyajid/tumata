import { useState } from 'react'
import type { FormEvent } from 'react'
import { Package } from 'lucide-react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Loader } from '../../components/common/Loader'
import { PasswordInput } from '../../components/common/PasswordInput'
import { ROUTES } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import type { LoginRequest } from '../../types/auth'
import { getErrorMessage } from '../../utils/error'

interface LoginFieldErrors {
  username?: string
  password?: string
}

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState<LoginRequest>({
    username: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const locationState = location.state as { from?: unknown } | null
  const redirectTo =
    typeof locationState?.from === 'string'
      ? locationState.from
      : ROUTES.DASHBOARD

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader size="lg" label="Memeriksa sesi..." />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  function updateField(field: keyof LoginRequest, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function validate(): boolean {
    const errors: LoginFieldErrors = {}
    if (!form.username.trim()) errors.username = 'Username wajib diisi.'
    if (!form.password) errors.password = 'Password wajib diisi.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    setErrorMessage(null)

    if (!validate()) return

    setIsSubmitting(true)
    try {
      await login({ username: form.username.trim(), password: form.password })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lg font-semibold text-gray-900">Tumata</p>
            <p className="text-xs text-gray-500">
              Sistem Manajemen Inventaris
            </p>
          </div>
        </div>

        <h1 className="mt-4 text-base font-semibold text-gray-900">
          Masuk ke akun Anda
        </h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Gunakan username dan password yang terdaftar.
        </p>

        {errorMessage ? (
          <Alert variant="error" className="mt-3">
            {errorMessage}
          </Alert>
        ) : null}

        <form className="mt-3 space-y-3" onSubmit={handleSubmit} noValidate>
          <Input
            id="username"
            label="Username"
            name="username"
            value={form.username}
            onChange={(event) => updateField('username', event.target.value)}
            error={fieldErrors.username}
            placeholder="Masukkan username"
            autoComplete="username"
            autoFocus
            disabled={isSubmitting}
          />

          <PasswordInput
            id="password"
            label="Password"
            name="password"
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            error={fieldErrors.password}
            placeholder="Masukkan password"
            autoComplete="current-password"
            disabled={isSubmitting}
          />

          <Button type="submit" fullWidth loading={isSubmitting}>
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>
      </div>
    </div>
  )
}
