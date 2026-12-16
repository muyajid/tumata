import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { useAvailableUnits } from '../../hooks/useAvailableUnits'
import { ApiError } from '../../services/api'
import { createLoan } from '../../services/loan'
import type { ItemDetail } from '../../types/item'
import type { AvailableUnit } from '../../types/loan'
import {
  dateTimeLocalToIso,
  formatDateTime,
  isPastDateTime,
  toDateTimeLocalValue,
} from '../../utils/date'
import { getErrorMessage } from '../../utils/error'
import { UnitRow } from './UnitRow'

interface UserLoanFormProps {
  item: ItemDetail
  onSubmittingChange: (isSubmitting: boolean) => void
  onConfirmOpenChange: (isOpen: boolean) => void
  onCreated: (message: string) => void
}

interface LoanFieldErrors {
  borrowedDate?: string
  returnDate?: string
  unit?: string
  purpose?: string
}

function SummaryRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex gap-3 py-1.5 first:pt-0 last:pb-0">
      <dt className="w-16 shrink-0 text-gray-500">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words text-gray-900">
        {children}
      </dd>
    </div>
  )
}

export function UserLoanForm({
  item,
  onSubmittingChange,
  onConfirmOpenChange,
  onCreated,
}: UserLoanFormProps) {
  const [borrowedDate, setBorrowedDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [selectedUnit, setSelectedUnit] = useState<AvailableUnit | null>(null)
  const [purpose, setPurpose] = useState('')
  const [fieldErrors, setFieldErrors] = useState<LoanFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)

  const borrowedIso = dateTimeLocalToIso(borrowedDate)
  const returnIso = dateTimeLocalToIso(returnDate)
  const minBorrowedDateTime = toDateTimeLocalValue(new Date())
  const isBorrowedDatePast =
    borrowedIso !== null && isPastDateTime(borrowedIso)
  const isScheduleOrderValid =
    borrowedIso !== null &&
    returnIso !== null &&
    new Date(returnIso).getTime() > new Date(borrowedIso).getTime()
  const isScheduleValid = isScheduleOrderValid && !isBorrowedDatePast

  const {
    units,
    isLoading: isUnitsLoading,
    error: unitsError,
    refetch: refetchUnits,
  } = useAvailableUnits(
    isScheduleValid,
    item.id,
    borrowedIso ?? '',
    returnIso ?? '',
  )

  useEffect(() => {
    if (!errorMessage) return
    errorRef.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' })
  }, [errorMessage])

  function setConfirmOpen(open: boolean): void {
    setIsConfirmOpen(open)
    onConfirmOpenChange(open)
  }

  function clearFieldError(field: keyof LoanFieldErrors): void {
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  function handleBorrowedDateChange(value: string): void {
    setBorrowedDate(value)
    setSelectedUnit(null)
    setFieldErrors((previous) => ({
      ...previous,
      borrowedDate: undefined,
      returnDate: undefined,
      unit: undefined,
    }))
  }

  function handleReturnDateChange(value: string): void {
    setReturnDate(value)
    setSelectedUnit(null)
    setFieldErrors((previous) => ({
      ...previous,
      returnDate: undefined,
      unit: undefined,
    }))
  }

  function handleUnitSelect(unit: AvailableUnit): void {
    setSelectedUnit(unit)
    clearFieldError('unit')
  }

  function validate(): LoanFieldErrors {
    const errors: LoanFieldErrors = {}

    if (!borrowedDate) {
      errors.borrowedDate = 'Tanggal pinjam wajib diisi.'
    } else if (borrowedIso && isPastDateTime(borrowedIso)) {
      errors.borrowedDate = 'Tanggal pinjam tidak boleh sebelum waktu sekarang.'
    }

    if (!returnDate) {
      errors.returnDate = 'Tanggal kembali wajib diisi.'
    } else if (borrowedIso && returnIso && !isScheduleOrderValid) {
      errors.returnDate = 'Tanggal kembali harus setelah tanggal pinjam.'
    }

    if (!selectedUnit) errors.unit = 'Unit barang wajib dipilih.'

    const trimmedPurpose = purpose.trim()
    if (!trimmedPurpose) {
      errors.purpose = 'Tujuan peminjaman wajib diisi.'
    } else if (trimmedPurpose.length > 255) {
      errors.purpose = 'Tujuan peminjaman maksimal 255 karakter.'
    }

    return errors
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setErrorMessage(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setConfirmOpen(true)
  }

  async function handleConfirmCreate(): Promise<void> {
    if (!selectedUnit || !borrowedIso || !returnIso) {
      setConfirmOpen(false)
      setFieldErrors(validate())
      return
    }

    if (isPastDateTime(borrowedIso)) {
      setConfirmOpen(false)
      setFieldErrors((previous) => ({
        ...previous,
        borrowedDate: 'Tanggal pinjam tidak boleh sebelum waktu sekarang.',
      }))
      return
    }

    setIsSubmitting(true)
    onSubmittingChange(true)
    setErrorMessage(null)

    try {
      const response = await createLoan({
        unitId: selectedUnit.id,
        purpose: purpose.trim(),
        borrowedDate: borrowedIso,
        returnDate: returnIso,
      })

      setConfirmOpen(false)
      onCreated(
        `Pengajuan peminjaman ${response.data.code} berhasil dikirim dengan status ${response.data.status}.`,
      )
    } catch (error) {
      setConfirmOpen(false)
      const details =
        error instanceof ApiError && Array.isArray(error.errors)
          ? error.errors.map((item) => item.message).join(' ')
          : ''
      setErrorMessage(
        details
          ? `${getErrorMessage(error)} ${details}`
          : getErrorMessage(error),
      )
    } finally {
      setIsSubmitting(false)
      onSubmittingChange(false)
    }
  }

  const canShowUnitCount =
    isScheduleValid &&
    !isUnitsLoading &&
    !unitsError &&
    borrowedDate !== '' &&
    returnDate !== ''

  const prefix = item.name.trim().charAt(0).toUpperCase() || '?'

  return (
    <div>
      <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/70 p-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-base font-semibold text-blue-700 ring-1 ring-blue-100"
        >
          {prefix}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">
            {item.name}
          </p>
          <p className="truncate font-mono text-xs text-gray-500">
            {item.code}
          </p>
        </div>
        <div className="hidden min-w-0 text-right sm:block">
          <p className="truncate text-xs text-gray-600">{item.location.name}</p>
          <p className="truncate text-xs text-gray-500">
            {item.department.code}
          </p>
        </div>
      </div>

      {errorMessage ? (
        <div ref={errorRef} className="mt-3">
          <Alert variant="error">{errorMessage}</Alert>
        </div>
      ) : null}

      <form
        id="user-loan-form"
        className="mt-4 space-y-4"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="user-loan-borrowed-date"
            label="Tanggal pinjam"
            type="datetime-local"
            value={borrowedDate}
            min={minBorrowedDateTime}
            onChange={(event) =>
              handleBorrowedDateChange(event.target.value)
            }
            error={fieldErrors.borrowedDate}
            disabled={isSubmitting}
          />
          <Input
            id="user-loan-return-date"
            label="Tanggal kembali"
            type="datetime-local"
            value={returnDate}
            min={borrowedDate || minBorrowedDateTime}
            onChange={(event) => handleReturnDateChange(event.target.value)}
            error={fieldErrors.returnDate}
            disabled={isSubmitting}
          />
        </div>

        <section className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h4 className="text-sm font-medium text-gray-700">
              Unit tersedia
            </h4>
            {canShowUnitCount ? (
              <span className="text-xs text-gray-500">
                {units.length} unit tersedia
              </span>
            ) : null}
          </div>

          {!borrowedDate || !returnDate ? (
            <p className="rounded-lg border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500">
              Isi tanggal pinjam dan tanggal kembali untuk melihat unit yang
              tersedia.
            </p>
          ) : isBorrowedDatePast ? (
            <Alert variant="warning">
              Tanggal pinjam sudah lewat. Pilih waktu mulai sekarang atau
              setelahnya.
            </Alert>
          ) : !isScheduleOrderValid ? (
            <Alert variant="warning">
              Tanggal kembali harus setelah tanggal pinjam.
            </Alert>
          ) : isUnitsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[60px] animate-pulse rounded-lg bg-gray-100"
                />
              ))}
            </div>
          ) : unitsError ? (
            <div className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-red-700">{unitsError}</p>
              <Button variant="secondary" onClick={refetchUnits}>
                Coba lagi
              </Button>
            </div>
          ) : units.length === 0 ? (
            <Alert variant="warning">
              Tidak ada unit tersedia pada jadwal tersebut. Coba ubah tanggal
              pinjam atau tanggal kembali.
            </Alert>
          ) : (
            <ul className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
              {units.map((unit) => (
                <UnitRow
                  key={unit.id}
                  unit={unit}
                  selected={selectedUnit?.id === unit.id}
                  onSelect={() => handleUnitSelect(unit)}
                />
              ))}
            </ul>
          )}

          {fieldErrors.unit ? (
            <p className="text-xs text-red-600">{fieldErrors.unit}</p>
          ) : null}
        </section>

        <Textarea
          id="user-loan-purpose"
          label="Tujuan peminjaman"
          value={purpose}
          rows={3}
          maxLength={255}
          onChange={(event) => {
            setPurpose(event.target.value)
            clearFieldError('purpose')
          }}
          error={fieldErrors.purpose}
          hint={`${purpose.length}/255 karakter`}
          placeholder="Contoh: Untuk presentasi mata pelajaran Bahasa Inggris"
          disabled={isSubmitting}
        />
      </form>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Ajukan peminjaman"
        confirmLabel="Ya, ajukan"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmCreate()}
        onCancel={() => {
          if (!isSubmitting) setConfirmOpen(false)
        }}
        message={
          <div className="space-y-2">
            <p>
              Pengajuan akan dikirim ke admin dengan status{' '}
              <span className="font-medium text-gray-900">Menunggu</span>.
              Pastikan data berikut sudah benar.
            </p>
            <dl className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-gray-50 p-2.5 text-sm">
              <SummaryRow label="Barang">{item.name}</SummaryRow>
              <SummaryRow label="Unit">
                <span className="font-mono">{selectedUnit?.code}</span>
              </SummaryRow>
              <SummaryRow label="Mulai">
                {formatDateTime(borrowedIso)}
              </SummaryRow>
              <SummaryRow label="Kembali">
                {formatDateTime(returnIso)}
              </SummaryRow>
              <SummaryRow label="Tujuan">
                <span className="font-normal">{purpose.trim()}</span>
              </SummaryRow>
            </dl>
          </div>
        }
      />
    </div>
  )
}
