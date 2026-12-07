import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { Textarea } from '../../components/common/Textarea'
import { useDepartments } from '../../hooks/useDepartments'
import { updateItem } from '../../services/inventory'
import type { UpdateItemPayload } from '../../services/inventory'
import { ApiError } from '../../services/api'
import type { ItemDetail } from '../../types/item'
import { getErrorMessage } from '../../utils/error'

interface EditItemDialogProps {
  item: ItemDetail
  onClose: () => void
  onUpdated: (message: string) => void
}

interface ItemForm {
  name: string
  departmentId: string
  locationId: string
  procurementYear: string
  description: string
}

interface ItemFieldErrors {
  name?: string
  departmentId?: string
  locationId?: string
  procurementYear?: string
  description?: string
}

const currentYear = new Date().getFullYear()

export function EditItemDialog({
  item,
  onClose,
  onUpdated,
}: EditItemDialogProps) {
  const [form, setForm] = useState<ItemForm>({
    name: item.name,
    departmentId: item.department.id,
    locationId: item.location.id,
    procurementYear: String(item.procurementYear),
    description: item.description ?? '',
  })
  const [fieldErrors, setFieldErrors] = useState<ItemFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const {
    departments,
    isLoading: isDepartmentsLoading,
    error: departmentsError,
    refetch: refetchDepartments,
  } = useDepartments(true)

  const selectedDepartment = departments.find(
    (department) => department.id === form.departmentId,
  )
  const departmentLocations = selectedDepartment?.locations ?? []

  const departmentOptions: SelectOption[] = [
    {
      value: '',
      label: isDepartmentsLoading ? 'Memuat department...' : 'Pilih department',
    },
    ...departments.map((department) => ({
      value: department.id,
      label: `${department.name} (${department.code})`,
    })),
  ]

  const locationOptions: SelectOption[] = [
    {
      value: '',
      label: !form.departmentId
        ? 'Pilih department dulu'
        : departmentLocations.length === 0
          ? 'Department ini belum punya lokasi'
          : 'Pilih lokasi',
    },
    ...departmentLocations.map((location) => ({
      value: location.id,
      label: `${location.name} (${location.code})`,
    })),
  ]

  const hasChanges =
    form.name.trim() !== item.name ||
    form.departmentId !== item.department.id ||
    form.locationId !== item.location.id ||
    form.procurementYear.trim() !== String(item.procurementYear) ||
    form.description.trim() !== (item.description ?? '')

  function updateField(field: keyof ItemForm, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function handleDepartmentChange(value: string): void {
    setForm((previous) => ({
      ...previous,
      departmentId: value,
      locationId:
        value === item.department.id ? item.location.id : '',
    }))
    setFieldErrors((previous) => ({
      ...previous,
      departmentId: undefined,
      locationId: undefined,
    }))
    setErrorMessage(null)
  }

  function validate(): ItemFieldErrors {
    const errors: ItemFieldErrors = {}
    const name = form.name.trim()
    const year = Number(form.procurementYear)
    const description = form.description.trim()

    if (!name) errors.name = 'Nama barang wajib diisi.'
    else if (name.length < 3)
      errors.name = 'Nama barang minimal 3 karakter.'
    else if (name.length > 200)
      errors.name = 'Nama barang maksimal 200 karakter.'

    if (!form.departmentId) errors.departmentId = 'Department wajib dipilih.'
    if (!form.locationId) errors.locationId = 'Lokasi wajib dipilih.'

    if (!form.procurementYear.trim())
      errors.procurementYear = 'Tahun pengadaan wajib diisi.'
    else if (!Number.isInteger(year) || year < 1900 || year > currentYear)
      errors.procurementYear = `Tahun harus bilangan bulat antara 1900 dan ${currentYear}.`

    if (description.length > 200)
      errors.description = 'Deskripsi maksimal 200 karakter.'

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

    const payload: UpdateItemPayload = {}
    const name = form.name.trim()
    const description = form.description.trim()

    if (name !== item.name) payload.name = name
    if (
      form.departmentId !== item.department.id ||
      form.locationId !== item.location.id
    ) {
      payload.departmentId = form.departmentId
      payload.locationId = form.locationId
    }
    if (Number(form.procurementYear) !== item.procurementYear) {
      payload.procurementYear = Number(form.procurementYear)
    }
    if (description !== (item.description ?? '')) {
      payload.description = description
    }

    try {
      await updateItem(item.id, payload)
      onUpdated(`Barang ${name} berhasil diperbarui.`)
    } catch (error) {
      setIsConfirmOpen(false)
      const details =
        error instanceof ApiError && error.errors
          ? error.errors.map((fieldError) => fieldError.message).join(' ')
          : ''
      setErrorMessage(
        details
          ? `${getErrorMessage(error)} ${details}`
          : getErrorMessage(error),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Modal
        open
        title="Edit barang"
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
              form="edit-item-form"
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
          id="edit-item-form"
          className="space-y-3"
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            id="edit-item-name"
            label="Nama barang"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            error={fieldErrors.name}
            disabled={isSubmitting}
            autoFocus
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="edit-item-department"
                className="block text-sm font-medium text-gray-700"
              >
                Department
              </label>
              <Select
                id="edit-item-department"
                label="Department"
                value={form.departmentId}
                onChange={(event) =>
                  handleDepartmentChange(event.target.value)
                }
                options={departmentOptions}
                error={fieldErrors.departmentId}
                disabled={isSubmitting || isDepartmentsLoading}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-item-location"
                className="block text-sm font-medium text-gray-700"
              >
                Lokasi
              </label>
              <Select
                id="edit-item-location"
                label="Lokasi"
                value={form.locationId}
                onChange={(event) =>
                  updateField('locationId', event.target.value)
                }
                options={locationOptions}
                error={fieldErrors.locationId}
                disabled={
                  isSubmitting ||
                  !form.departmentId ||
                  departmentLocations.length === 0
                }
                className="w-full"
              />
            </div>
          </div>

          {departmentsError ? (
            <button
              type="button"
              onClick={refetchDepartments}
              className="text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
            >
              Gagal memuat department. Coba lagi
            </button>
          ) : null}

          <Input
            id="edit-item-year"
            label="Tahun pengadaan"
            type="number"
            min={1900}
            max={currentYear}
            value={form.procurementYear}
            onChange={(event) =>
              updateField('procurementYear', event.target.value)
            }
            error={fieldErrors.procurementYear}
            hint={`Antara 1900 dan ${currentYear}.`}
            disabled={isSubmitting}
          />

          <Textarea
            id="edit-item-description"
            label="Deskripsi"
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            error={fieldErrors.description}
            hint="Opsional, maksimal 200 karakter."
            disabled={isSubmitting}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan perubahan?"
        message={`Perubahan data barang ${item.name} akan disimpan.`}
        confirmLabel="Simpan"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmSave()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
