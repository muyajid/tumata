import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { createDepartment } from '../../services/inventory'
import { getErrorMessage } from '../../utils/error'

interface CreateDepartmentDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (message: string) => void
}

interface DepartmentForm {
  name: string
  code: string
}

interface DepartmentFieldErrors {
  name?: string
  code?: string
}

const initialForm: DepartmentForm = { name: '', code: '' }

export function CreateDepartmentDialog({
  open,
  onClose,
  onCreated,
}: CreateDepartmentDialogProps) {
  const [form, setForm] = useState<DepartmentForm>(initialForm)
  const [fieldErrors, setFieldErrors] = useState<DepartmentFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    const name = form.name.trim()
    setIsSubmitting(true)
    try {
      await createDepartment({ name, code: form.code.trim() })
      setForm(initialForm)
      setFieldErrors({})
      onCreated(`Department ${name} berhasil ditambahkan.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Tambah department"
      onClose={handleClose}
      closeDisabled={isSubmitting}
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
            form="create-department-form"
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
        id="create-department-form"
        className="space-y-3"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="department-name"
          label="Nama department"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={fieldErrors.name}
          placeholder="Contoh: Teknik Mesin"
          disabled={isSubmitting}
          autoFocus
        />

        <Input
          id="department-code"
          label="Kode"
          value={form.code}
          onChange={(event) => updateField('code', event.target.value)}
          error={fieldErrors.code}
          hint="Kode singkat department, mis. TM (2–20 karakter)."
          placeholder="Contoh: TM"
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  )
}
