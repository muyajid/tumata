import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { updateLocation } from '../../services/inventory'
import type { UpdateLocationPayload } from '../../services/inventory'
import type { Location } from '../../types/location'
import { getErrorMessage } from '../../utils/error'

interface EditLocationDialogProps {
  location: Location
  onClose: () => void
  onUpdated: (message: string) => void
}

interface LocationForm {
  name: string
  code: string
}

interface LocationFieldErrors {
  name?: string
  code?: string
}

export function EditLocationDialog({
  location,
  onClose,
  onUpdated,
}: EditLocationDialogProps) {
  const [form, setForm] = useState<LocationForm>({
    name: location.name,
    code: location.code,
  })
  const [fieldErrors, setFieldErrors] = useState<LocationFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const hasChanges =
    form.name.trim() !== location.name || form.code.trim() !== location.code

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

    const payload: UpdateLocationPayload = {}
    const name = form.name.trim()
    const code = form.code.trim()

    if (name !== location.name) payload.name = name
    if (code !== location.code) payload.code = code

    try {
      await updateLocation(location.id, payload)
      onUpdated(`Lokasi ${name} berhasil diperbarui.`)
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
        title="Edit lokasi"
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
              form="edit-location-form"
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
          id="edit-location-form"
          className="space-y-3"
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            id="edit-location-name"
            label="Nama lokasi"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            error={fieldErrors.name}
            disabled={isSubmitting}
            autoFocus
          />

          <Input
            id="edit-location-code"
            label="Kode"
            value={form.code}
            onChange={(event) => updateField('code', event.target.value)}
            error={fieldErrors.code}
            hint="Kode singkat lokasi, mis. LAB-M (2–20 karakter)."
            disabled={isSubmitting}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan perubahan?"
        message={`Perubahan data lokasi ${location.name} akan disimpan.`}
        confirmLabel="Simpan"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmSave()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
