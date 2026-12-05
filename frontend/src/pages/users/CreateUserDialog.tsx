import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { ROLES, isRole } from '../../constant/role'
import type { Role } from '../../constant/role'
import { useDepartments } from '../../hooks/useDepartments'
import { createUser } from '../../services/user'
import type { CreateUserPayload } from '../../services/user'
import { getErrorMessage } from '../../utils/error'

interface CreateUserDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (message: string) => void
}

interface CreateUserForm {
  username: string
  email: string
  phone: string
  role: Role | ''
  departmentId: string
}

interface CreateUserFieldErrors {
  username?: string
  email?: string
  phone?: string
  role?: string
  departmentId?: string
}

const initialForm: CreateUserForm = {
  username: '',
  email: '',
  phone: '',
  role: '',
  departmentId: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^(?:\+62|62|0)[0-9]{8,13}$/

const roleOptions: SelectOption[] = [
  { value: '', label: 'Pilih role' },
  { value: ROLES.SUPER_ADMIN, label: ROLES.SUPER_ADMIN },
  { value: ROLES.ADMIN, label: ROLES.ADMIN },
  { value: ROLES.USER, label: ROLES.USER },
]

export function CreateUserDialog({
  open,
  onClose,
  onCreated,
}: CreateUserDialogProps) {
  const [form, setForm] = useState<CreateUserForm>(initialForm)
  const [fieldErrors, setFieldErrors] = useState<CreateUserFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    departments,
    isLoading: isDepartmentsLoading,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useDepartments(open)

  const needsDepartment =
    form.role === ROLES.ADMIN || form.role === ROLES.USER

  const departmentOptions: SelectOption[] = [
    {
      value: '',
      label:
        form.role === ROLES.ADMIN ? 'Pilih department' : 'Tanpa department',
    },
    ...departments.map((department) => ({
      value: department.id,
      label: `${department.name} (${department.code})`,
    })),
  ]

  function updateField(field: keyof CreateUserForm, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function handleRoleChange(value: string): void {
    const nextRole = isRole(value) ? value : ''

    setForm((previous) => ({
      ...previous,
      role: nextRole,
      departmentId:
        nextRole === ROLES.SUPER_ADMIN ? '' : previous.departmentId,
    }))
    setFieldErrors((previous) => ({
      ...previous,
      role: undefined,
      departmentId: undefined,
    }))
    setErrorMessage(null)
  }

  function validate(): CreateUserFieldErrors {
    const errors: CreateUserFieldErrors = {}
    const username = form.username.trim()
    const email = form.email.trim()
    const phone = form.phone.trim()

    if (!username) errors.username = 'Username wajib diisi.'
    else if (username.length < 3)
      errors.username = 'Username minimal 3 karakter.'

    if (!email) errors.email = 'Email wajib diisi.'
    else if (!EMAIL_PATTERN.test(email))
      errors.email = 'Format email tidak valid.'

    if (!phone) errors.phone = 'Nomor telepon wajib diisi.'
    else if (!PHONE_PATTERN.test(phone))
      errors.phone = 'Format nomor tidak valid (contoh: 081234567890).'

    if (!form.role) errors.role = 'Role wajib dipilih.'

    if (form.role === ROLES.ADMIN && !form.departmentId)
      errors.departmentId = 'Department wajib dipilih untuk Admin.'

    return errors
  }

  function handleClose(): void {
    if (isSubmitting) return

    setForm(initialForm)
    setFieldErrors({})
    setErrorMessage(null)
    onClose()
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    setErrorMessage(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return
    if (!form.role) return

    setIsSubmitting(true)
    try {
      const payload: CreateUserPayload = {
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
      }
      if (form.role !== ROLES.SUPER_ADMIN && form.departmentId) {
        payload.departmentId = form.departmentId
      }

      await createUser(payload)
      setForm(initialForm)
      setFieldErrors({})
      onCreated(
        'Pengguna berhasil ditambahkan. Kredensial dikirim ke email pengguna.',
      )
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Tambah pengguna"
      onClose={handleClose}
      closeDisabled={isSubmitting}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            type="submit"
            form="create-user-form"
            loading={isSubmitting}
          >
            Simpan
          </Button>
        </>
      }
    >
      {errorMessage ? (
        <Alert variant="error" className="mb-3">
          {errorMessage}
        </Alert>
      ) : null}

      <form
        id="create-user-form"
        className="space-y-3"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="create-username"
          label="Username"
          value={form.username}
          onChange={(event) => updateField('username', event.target.value)}
          error={fieldErrors.username}
          placeholder="Masukkan username"
          autoComplete="off"
          disabled={isSubmitting}
        />

        <Input
          id="create-email"
          label="Email"
          type="email"
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
          error={fieldErrors.email}
          placeholder="nama@example.com"
          autoComplete="off"
          disabled={isSubmitting}
        />

        <Input
          id="create-phone"
          label="Nomor telepon"
          type="tel"
          value={form.phone}
          onChange={(event) => updateField('phone', event.target.value)}
          error={fieldErrors.phone}
          hint="Format: 08xxxxxxxxxx"
          placeholder="081234567890"
          autoComplete="off"
          disabled={isSubmitting}
        />

        <div className="space-y-1.5">
          <label
            htmlFor="create-role"
            className="block text-sm font-medium text-gray-700"
          >
            Role
          </label>
          <Select
            id="create-role"
            label="Role"
            value={form.role}
            onChange={(event) => handleRoleChange(event.target.value)}
            options={roleOptions}
            error={fieldErrors.role}
            disabled={isSubmitting}
            className="w-full"
          />
        </div>

        {needsDepartment ? (
          <div className="space-y-1.5">
            <label
              htmlFor="create-department"
              className="block text-sm font-medium text-gray-700"
            >
              Department{' '}
              {form.role === ROLES.ADMIN ? (
                <span className="text-red-500">*</span>
              ) : (
                <span className="font-normal text-gray-400">(opsional)</span>
              )}
            </label>
            <Select
              id="create-department"
              label="Department"
              value={form.departmentId}
              onChange={(event) =>
                updateField('departmentId', event.target.value)
              }
              options={departmentOptions}
              error={fieldErrors.departmentId}
              disabled={isSubmitting || isDepartmentsLoading}
              className="w-full"
            />
            {departmentsError ? (
              <button
                type="button"
                onClick={refetchDepartments}
                className="text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
              >
                Gagal memuat department. Coba lagi
              </button>
            ) : null}
          </div>
        ) : null}

        {form.role === ROLES.SUPER_ADMIN ? (
          <p className="text-xs text-gray-500">
            Super Admin tidak memiliki department.
          </p>
        ) : null}

        <p className="text-xs text-gray-500">
          Password akun dibuat otomatis oleh sistem dan dikirim ke email
          pengguna.
        </p>
      </form>
    </Modal>
  )
}
