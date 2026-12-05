import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { ROLES, isRole } from '../../constant/role'
import type { Role } from '../../constant/role'
import { useDepartments } from '../../hooks/useDepartments'
import { updateUser } from '../../services/user'
import type { UpdateUserPayload } from '../../services/user'
import type { User } from '../../types/user'
import { getErrorMessage } from '../../utils/error'

interface EditUserDialogProps {
  user: User
  onClose: () => void
  onUpdated: (message: string) => void
}

interface EditUserForm {
  username: string
  email: string
  phone: string
  role: Role
  departmentId: string
}

interface EditUserFieldErrors {
  username?: string
  email?: string
  phone?: string
  departmentId?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^(?:\+62|62|0)[0-9]{8,13}$/

const roleOptions: SelectOption[] = [
  { value: ROLES.SUPER_ADMIN, label: ROLES.SUPER_ADMIN },
  { value: ROLES.ADMIN, label: ROLES.ADMIN },
  { value: ROLES.USER, label: ROLES.USER },
]

export function EditUserDialog({
  user,
  onClose,
  onUpdated,
}: EditUserDialogProps) {
  const [form, setForm] = useState<EditUserForm>({
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    departmentId: user.department?.id ?? '',
  })
  const [fieldErrors, setFieldErrors] = useState<EditUserFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const {
    departments,
    isLoading: isDepartmentsLoading,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useDepartments(true)

  const needsDepartment =
    form.role === ROLES.ADMIN || form.role === ROLES.USER
  const originalDepartmentId = user.department?.id ?? ''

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

  const hasChanges =
    form.username.trim() !== user.username ||
    form.email.trim() !== user.email ||
    form.phone.trim() !== user.phone ||
    form.role !== user.role ||
    (form.role !== ROLES.SUPER_ADMIN &&
      form.departmentId !== originalDepartmentId)

  function updateField(
    field: keyof EditUserForm,
    value: string,
  ): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function handleRoleChange(value: string): void {
    const nextRole = isRole(value) ? value : user.role

    setForm((previous) => ({
      ...previous,
      role: nextRole,
      departmentId:
        nextRole === ROLES.SUPER_ADMIN ? '' : previous.departmentId,
    }))
    setFieldErrors((previous) => ({
      ...previous,
      departmentId: undefined,
    }))
    setErrorMessage(null)
  }

  function validate(): EditUserFieldErrors {
    const errors: EditUserFieldErrors = {}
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

    if (form.role === ROLES.ADMIN && !form.departmentId)
      errors.departmentId = 'Department wajib dipilih untuk Admin.'

    return errors
  }

  function handleClose(): void {
    if (isSubmitting) return
    onClose()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setErrorMessage(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsConfirmOpen(true)
  }

  async function handleConfirmSave(): Promise<void> {
    setIsSubmitting(true)
    setErrorMessage(null)

    const payload: UpdateUserPayload = {}
    const username = form.username.trim()
    const email = form.email.trim()
    const phone = form.phone.trim()

    if (username !== user.username) payload.username = username
    if (email !== user.email) payload.email = email
    if (phone !== user.phone) payload.phone = phone
    if (form.role !== user.role) payload.role = form.role
    if (
      form.role !== ROLES.SUPER_ADMIN &&
      form.departmentId !== originalDepartmentId
    ) {
      payload.departmentId = form.departmentId || null
    }

    try {
      await updateUser(user.id, payload)
      onUpdated(`Data pengguna ${user.username} berhasil diperbarui.`)
    } catch (error) {
      setIsConfirmOpen(false)
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Modal
        open
        title="Edit pengguna"
        onClose={handleClose}
        closeDisabled={isSubmitting || isConfirmOpen}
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
              form="edit-user-form"
              loading={isSubmitting}
              disabled={!hasChanges}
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
          id="edit-user-form"
          className="space-y-3"
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            id="edit-username"
            label="Username"
            value={form.username}
            onChange={(event) => updateField('username', event.target.value)}
            error={fieldErrors.username}
            autoComplete="off"
            disabled={isSubmitting}
          />

          <Input
            id="edit-email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            error={fieldErrors.email}
            autoComplete="off"
            disabled={isSubmitting}
          />

          <Input
            id="edit-phone"
            label="Nomor telepon"
            type="tel"
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            error={fieldErrors.phone}
            hint="Format: 08xxxxxxxxxx"
            autoComplete="off"
            disabled={isSubmitting}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="edit-role"
              className="block text-sm font-medium text-gray-700"
            >
              Role
            </label>
            <Select
              id="edit-role"
              label="Role"
              value={form.role}
              onChange={(event) => handleRoleChange(event.target.value)}
              options={roleOptions}
              disabled={isSubmitting}
              className="w-full"
            />
          </div>

          {needsDepartment ? (
            <div className="space-y-1.5">
              <label
                htmlFor="edit-department"
                className="block text-sm font-medium text-gray-700"
              >
                Department{' '}
                {form.role === ROLES.ADMIN ? (
                  <span className="text-red-500">*</span>
                ) : (
                  <span className="font-normal text-gray-400">
                    (opsional)
                  </span>
                )}
              </label>
              <Select
                id="edit-department"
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
        </form>
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan perubahan?"
        message={`Perubahan data pengguna ${user.username} akan disimpan.`}
        confirmLabel="Simpan"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmSave()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
