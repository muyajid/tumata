import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Modal } from '../../components/common/Modal'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { createItem } from '../../services/inventory'
import { ApiError } from '../../services/api'
import type { Department } from '../../types/department'
import { getErrorMessage } from '../../utils/error'

interface CreateItemDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (message: string) => void
  departments: Department[]
  isDepartmentsLoading: boolean
  departmentsError: string | null
  refetchDepartments: () => void
}

interface ItemForm {
  name: string
  departmentId: string
  locationId: string
  procurementYear: string
  quantity: string
}

interface ItemFieldErrors {
  name?: string
  departmentId?: string
  locationId?: string
  procurementYear?: string
  quantity?: string
}

const initialForm: ItemForm = {
  name: '',
  departmentId: '',
  locationId: '',
  procurementYear: '',
  quantity: '',
}

const currentYear = new Date().getFullYear()

export function CreateItemDialog({
  open,
  onClose,
  onCreated,
  departments,
  isDepartmentsLoading,
  departmentsError,
  refetchDepartments,
}: CreateItemDialogProps) {
  const [form, setForm] = useState<ItemForm>(initialForm)
  const [fieldErrors, setFieldErrors] = useState<ItemFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  function updateField(field: keyof ItemForm, value: string): void {
    setForm((previous) => ({ ...previous, [field]: value }))
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
    setErrorMessage(null)
  }

  function handleDepartmentChange(value: string): void {
    setForm((previous) => ({
      ...previous,
      departmentId: value,
      locationId: '',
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
    const quantity = Number(form.quantity)

    if (!name) errors.name = 'Nama barang wajib diisi.'
    else if (name.length < 3)
      errors.name = 'Nama barang minimal 3 karakter.'
    else if (name.length > 200)
      errors.name = 'Nama barang maksimal 200 karakter.'

    if (!form.departmentId) errors.departmentId = 'Department wajib dipilih.'
    if (!form.locationId) errors.locationId = 'Lokasi wajib dipilih.'

    if (!form.procurementYear.trim())
      errors.procurementYear = 'Tahun pengadaan wajib diisi.'
    else if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > currentYear
    )
      errors.procurementYear = `Tahun harus bilangan bulat antara 1900 dan ${currentYear}.`

    if (!form.quantity.trim()) errors.quantity = 'Jumlah unit wajib diisi.'
    else if (!Number.isInteger(quantity) || quantity < 1)
      errors.quantity = 'Jumlah unit minimal 1 bilangan bulat.'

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
      await createItem({
        name,
        departmentId: form.departmentId,
        locationId: form.locationId,
        procurementYear: Number(form.procurementYear),
        quantity: Number(form.quantity),
      })
      setForm(initialForm)
      setFieldErrors({})
      onCreated(`Barang ${name} berhasil ditambahkan.`)
    } catch (error) {
      const details =
        error instanceof ApiError && error.errors
          ? error.errors.map((item) => item.message).join(' ')
          : ''
      setErrorMessage(
        details ? `${getErrorMessage(error)} ${details}` : getErrorMessage(error),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Tambah barang"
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
            form="create-item-form"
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
        id="create-item-form"
        className="space-y-3"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="item-name"
          label="Nama barang"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={fieldErrors.name}
          placeholder="Contoh: Proyektor EPSON"
          disabled={isSubmitting}
          autoFocus
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="item-department"
              className="block text-sm font-medium text-gray-700"
            >
              Department
            </label>
            <Select
              id="item-department"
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
              htmlFor="item-location"
              className="block text-sm font-medium text-gray-700"
            >
              Lokasi
            </label>
            <Select
              id="item-location"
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="item-year"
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

          <Input
            id="item-quantity"
            label="Jumlah unit"
            type="number"
            min={1}
            value={form.quantity}
            onChange={(event) => updateField('quantity', event.target.value)}
            error={fieldErrors.quantity}
            hint="Unit akan dibuat otomatis sejumlah ini."
            disabled={isSubmitting}
          />
        </div>
      </form>
    </Modal>
  )
}
