import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { updateDepartment } from '../../services/inventory'
import type { UpdateDepartmentPayload } from '../../services/inventory'
import type { Department } from '../../types/department'
import { getErrorMessage } from '../../utils/error'

interface EditDepartmentDialogProps {
  department: Department
  onClose: () => void
  onUpdated: (message: string) => void
}

interface DepartmentForm {
  name: string
  code: string
}

interface DepartmentFieldErrors {
  name?: string
  code?: string
}

export function EditDepartmentDialog({
  department,
  onClose,
  onUpdated,
}: EditDepartmentDialogProps) {
  const [form, setForm] = useState<DepartmentForm>({
    name: department.name,
    code: department.code,
  })
  const [fieldErrors, setFieldErrors] = useState<DepartmentFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const hasChanges =
    form.name.trim() !== department.name ||
    form.code.trim() !== department.code

  function updateField(field: keyof DepartmentForm, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function validate(): DepartmentFieldErrors {
    const errors: DepartmentFieldErrors = {}
    const name = form.name.trim()
    const code = form.code.trim()

    if (!name) errors.name = 'Nama department wajib diisi.'
    else if (name.length < 2)
      errors.name = 'Nama department minimal 2 karakter.'
    else if (name.length > 100)
      errors.name = 'Nama department maksimal 100 karakter.'

    if (!code) errors.code = 'Kode department wajib diisi.'
    else if (code.length < 2)
      errors.code = 'Kode department minimal 2 karakter.'
    else if (code.length > 20)
      errors.code = 'Kode department maksimal 20 karakter.'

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

    const payload: UpdateDepartmentPayload = {}
    const name = form.name.trim()
    const code = form.code.trim()

    if (name !== department.name) payload.name = name
    if (code !== department.code) payload.code = code

    try {
      await updateDepartment(department.id, payload)
      onUpdated(`Department ${name} berhasil diperbarui.`)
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
        title="Edit department"
        onClose={handleClose}
        closeDisabled={isSubmitting || isConfirmOpen}
        size="sm"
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
              form="edit-department-form"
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
          id="edit-department-form"
          className="space-y-3"
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            id="edit-department-name"
            label="Nama department"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            error={fieldErrors.name}
            disabled={isSubmitting}
            autoFocus
          />

          <Input
            id="edit-department-code"
            label="Kode"
            value={form.code}
            onChange={(event) => updateField('code', event.target.value)}
            error={fieldErrors.code}
            hint="Kode singkat department, mis. TM (2–20 karakter)."
            disabled={isSubmitting}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan perubahan?"
        message={`Perubahan data department ${department.name} akan disimpan.`}
        confirmLabel="Simpan"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmSave()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
