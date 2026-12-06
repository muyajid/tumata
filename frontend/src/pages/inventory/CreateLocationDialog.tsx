import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { createLocation } from '../../services/inventory'
import { getErrorMessage } from '../../utils/error'

interface CreateLocationDialogProps {
  open: boolean
  departmentId: string
  departmentName: string
  onClose: () => void
  onCreated: (message: string) => void
}

interface LocationForm {
  name: string
  code: string
}

interface LocationFieldErrors {
  name?: string
  code?: string
}

const initialForm: LocationForm = { name: '', code: '' }

export function CreateLocationDialog({
  open,
  departmentId,
  departmentName,
  onClose,
  onCreated,
}: CreateLocationDialogProps) {
  const [form, setForm] = useState<LocationForm>(initialForm)
  const [fieldErrors, setFieldErrors] = useState<LocationFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof LocationForm, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function validate(): LocationFieldErrors {
    const errors: LocationFieldErrors = {}
    const name = form.name.trim()
    const code = form.code.trim()

    if (!name) errors.name = 'Nama lokasi wajib diisi.'
    else if (name.length < 2)
      errors.name = 'Nama lokasi minimal 2 karakter.'
    else if (name.length > 100)
      errors.name = 'Nama lokasi maksimal 100 karakter.'

    if (!code) errors.code = 'Kode lokasi wajib diisi.'
    else if (code.length < 2)
      errors.code = 'Kode lokasi minimal 2 karakter.'
    else if (code.length > 20)
      errors.code = 'Kode lokasi maksimal 20 karakter.'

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
      await createLocation({
        name,
        code: form.code.trim(),
        departmentId,
      })
      setForm(initialForm)
      setFieldErrors({})
      onCreated(`Lokasi ${name} berhasil ditambahkan.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Tambah lokasi"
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
            form="create-location-form"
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
        id="create-location-form"
        className="space-y-3"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="rounded-lg bg-gray-50 px-2.5 py-2 text-sm">
          <span className="text-gray-500">Department: </span>
          <span className="font-medium text-gray-900">{departmentName}</span>
        </div>

        <Input
          id="location-name"
          label="Nama lokasi"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={fieldErrors.name}
          placeholder="Contoh: Lab Mesin"
          disabled={isSubmitting}
          autoFocus
        />

        <Input
          id="location-code"
          label="Kode"
          value={form.code}
          onChange={(event) => updateField('code', event.target.value)}
          error={fieldErrors.code}
          hint="Kode singkat lokasi, mis. LAB-M (2–20 karakter)."
          placeholder="Contoh: LAB-M"
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  )
}
