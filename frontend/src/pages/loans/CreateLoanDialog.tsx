import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Check, Clock, Package, Search, X } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Input } from '../../components/common/Input'
import { Loader } from '../../components/common/Loader'
import { Modal } from '../../components/common/Modal'
import { Textarea } from '../../components/common/Textarea'
import { ROLES } from '../../constant/role'
import { useAuth } from '../../hooks/useAuth'
import { useAvailableUnits } from '../../hooks/useAvailableUnits'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useItemSearch } from '../../hooks/useItemSearch'
import { useUserSearch } from '../../hooks/useUserSearch'
import { ApiError } from '../../services/api'
import { createLoan } from '../../services/loan'
import type { Item } from '../../types/item'
import type { AvailableUnit } from '../../types/loan'
import type { User } from '../../types/user'
import { dateTimeLocalToIso, formatDateTime, toDateTimeLocalValue } from '../../utils/date'
import { getErrorMessage } from '../../utils/error'

interface CreateLoanDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (message: string) => void
}

interface LoanFieldErrors {
  user?: string
  item?: string
  borrowedDate?: string
  returnDate?: string
  unit?: string
  purpose?: string
}

interface PickerOption {
  id: string
  title: string
  meta: string
}

const MIN_SEARCH_LENGTH = 2

const searchInputClass =
  'min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm text-gray-900 shadow-xs transition-colors duration-150 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-50 motion-reduce:transition-none'

function userMeta(user: User): string {
  return user.department
    ? `${user.email} · ${user.department.name}`
    : user.email
}

function itemMeta(item: Item): string {
  return `${item.code} · ${item.department.name} · ${item.location.name}`
}

function isPastDateTime(iso: string): boolean {
  const now = new Date()
  now.setSeconds(0, 0)

  return new Date(iso).getTime() < now.getTime()
}

/* ---------- Bagian kecil yang dipakai ulang ---------- */

function Notice({
  tone = 'muted',
  children,
}: {
  tone?: 'muted' | 'warning'
  children: ReactNode
}) {
  return (
    <p
      className={`rounded-lg border px-3 py-2 text-sm ${
        tone === 'warning'
          ? 'border-amber-200 bg-amber-50 text-amber-800'
          : 'border-dashed border-gray-300 bg-gray-50 text-gray-500'
      }`}
    >
      {children}
    </p>
  )
}

function SearchPicker({
  id,
  label,
  placeholder,
  query,
  onQueryChange,
  isOpen,
  onOpenChange,
  selected,
  leading,
  onClear,
  clearLabel,
  options,
  isLoading,
  error,
  onSelect,
  loadingLabel,
  emptyLabel,
  fieldError,
  disabled,
}: {
  id: string
  label: string
  placeholder: string
  query: string
  onQueryChange: (value: string) => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selected: { title: string; meta: string } | null
  leading: ReactNode
  onClear: () => void
  clearLabel: string
  options: PickerOption[]
  isLoading: boolean
  error: string | null | undefined
  onSelect: (id: string) => void
  loadingLabel: string
  emptyLabel: string
  fieldError?: string
  disabled: boolean
}) {
  const trimmedLength = query.trim().length
  const showResults = isOpen && trimmedLength >= MIN_SEARCH_LENGTH
  const showMinHint =
    !selected && trimmedLength > 0 && trimmedLength < MIN_SEARCH_LENGTH

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>

      {selected ? (
        <div className="flex items-center gap-2.5 rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2">
          {leading}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">
              {selected.title}
            </p>
            <p className="truncate text-xs text-gray-500">{selected.meta}</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label={clearLabel}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors duration-150 hover:bg-white hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none disabled:cursor-not-allowed motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          className="relative"
          onBlur={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            ) {
              onOpenChange(false)
            }
          }}
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            id={id}
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onFocus={() => onOpenChange(true)}
            placeholder={placeholder}
            autoComplete="off"
            disabled={disabled}
            className={searchInputClass}
          />

          {showResults ? (
            <div className="mt-1.5 max-h-48 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-sm">
              {isLoading ? (
                <p className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500">
                  <Loader size="sm" />
                  {loadingLabel}
                </p>
              ) : error ? (
                <p className="px-3 py-2 text-sm text-red-600">{error}</p>
              ) : options.length === 0 ? (
                <p className="px-3 py-2 text-sm text-gray-500">
                  {emptyLabel}
                </p>
              ) : (
                options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSelect(option.id)}
                    className="block w-full px-3 py-2 text-left transition-colors duration-150 hover:bg-blue-50 focus:bg-blue-50 focus:outline-none motion-reduce:transition-none"
                  >
                    <span className="block truncate text-sm font-medium text-gray-900">
                      {option.title}
                    </span>
                    <span className="block truncate text-xs text-gray-500">
                      {option.meta}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>
      )}

      {fieldError ? <p className="text-xs text-red-600">{fieldError}</p> : null}
      {showMinHint ? (
        <p className="text-xs text-gray-500">
          Ketik minimal {MIN_SEARCH_LENGTH} karakter untuk mencari.
        </p>
      ) : null}
    </div>
  )
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-1.5 first:pt-0 last:pb-0">
      <dt className="w-16 shrink-0 text-gray-500">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium break-words text-gray-900">
        {children}
      </dd>
    </div>
  )
}

/* ---------- Dialog ---------- */

export function CreateLoanDialog({
  open,
  onClose,
  onCreated,
}: CreateLoanDialogProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === ROLES.ADMIN

  const [userQuery, setUserQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isUserListOpen, setIsUserListOpen] = useState(false)
  const [itemQuery, setItemQuery] = useState('')
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [isItemListOpen, setIsItemListOpen] = useState(false)
  const [borrowedDate, setBorrowedDate] = useState(() =>
    isAdmin ? toDateTimeLocalValue(new Date()) : '',
  )
  const [returnDate, setReturnDate] = useState('')
  const [selectedUnit, setSelectedUnit] = useState<AvailableUnit | null>(null)
  const [purpose, setPurpose] = useState('')
  const [fieldErrors, setFieldErrors] = useState<LoanFieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const debouncedUserQuery = useDebouncedValue(userQuery.trim(), 300)
  const debouncedItemQuery = useDebouncedValue(itemQuery.trim(), 300)

  const {
    users,
    isLoading: isUsersLoading,
    error: usersError,
  } = useUserSearch(
    open && !selectedUser && debouncedUserQuery.length >= MIN_SEARCH_LENGTH,
    debouncedUserQuery,
  )

  const {
    items,
    isLoading: isItemsLoading,
    error: itemsError,
  } = useItemSearch(
    open && !selectedItem && debouncedItemQuery.length >= MIN_SEARCH_LENGTH,
    debouncedItemQuery,
    user?.role === ROLES.ADMIN ? user.department?.id : undefined,
  )

  const borrowedIso = dateTimeLocalToIso(borrowedDate)
  const returnIso = dateTimeLocalToIso(returnDate)
  const minBorrowedDateTime = toDateTimeLocalValue(new Date())
  const isBorrowedDatePast =
    !isAdmin && borrowedIso !== null && isPastDateTime(borrowedIso)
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
    open && selectedItem !== null && isScheduleValid,
    selectedItem?.id ?? '',
    borrowedIso ?? '',
    returnIso ?? '',
  )

  function clearFieldError(field: keyof LoanFieldErrors): void {
    setFieldErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  function handleUserQueryChange(value: string): void {
    setUserQuery(value)
    setIsUserListOpen(true)
  }

  function handleUserSelect(selected: User): void {
    setSelectedUser(selected)
    setUserQuery('')
    setIsUserListOpen(false)
    clearFieldError('user')
  }

  function clearSelectedUser(): void {
    setSelectedUser(null)
    setUserQuery('')
  }

  function handleItemQueryChange(value: string): void {
    setItemQuery(value)
    setIsItemListOpen(true)
  }

  function handleItemSelect(selected: Item): void {
    setSelectedItem(selected)
    setItemQuery('')
    setIsItemListOpen(false)
    setSelectedUnit(null)
    setFieldErrors((previous) => ({
      ...previous,
      item: undefined,
      unit: undefined,
    }))
  }

  function clearSelectedItem(): void {
    setSelectedItem(null)
    setSelectedUnit(null)
    setItemQuery('')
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

    if (!selectedUser) errors.user = 'Peminjam wajib dipilih.'
    if (!selectedItem) errors.item = 'Barang wajib dipilih.'

    if (!isAdmin) {
      if (!borrowedDate) {
        errors.borrowedDate = 'Tanggal pinjam wajib diisi.'
      } else if (borrowedIso && isPastDateTime(borrowedIso)) {
        errors.borrowedDate =
          'Tanggal pinjam tidak boleh sebelum waktu sekarang.'
      }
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

  function resetForm(): void {
    setUserQuery('')
    setSelectedUser(null)
    setIsUserListOpen(false)
    setItemQuery('')
    setSelectedItem(null)
    setIsItemListOpen(false)
    setBorrowedDate(isAdmin ? toDateTimeLocalValue(new Date()) : '')
    setReturnDate('')
    setSelectedUnit(null)
    setPurpose('')
    setFieldErrors({})
    setErrorMessage(null)
  }

  function handleClose(): void {
    if (isSubmitting) return

    setIsConfirmOpen(false)
    resetForm()
    onClose()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    setErrorMessage(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    if (isAdmin && returnIso) {
      const now = new Date()
      if (new Date(returnIso).getTime() <= now.getTime()) {
        setFieldErrors({
          returnDate: 'Tanggal kembali harus setelah waktu sekarang.',
        })
        return
      }
    }

    setIsConfirmOpen(true)
  }

  async function handleConfirmCreate(): Promise<void> {
    const finalBorrowedIso = isAdmin ? new Date().toISOString() : borrowedIso

    if (!selectedUser || !selectedUnit || !returnIso || !finalBorrowedIso) {
      return
    }

    if (new Date(returnIso).getTime() <= new Date(finalBorrowedIso).getTime()) {
      setIsConfirmOpen(false)
      setFieldErrors((previous) => ({
        ...previous,
        returnDate: 'Tanggal kembali harus setelah waktu sekarang.',
      }))
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const response = await createLoan({
        unitId: selectedUnit.id,
        userId: selectedUser.id,
        purpose: purpose.trim(),
        borrowedDate: finalBorrowedIso,
        returnDate: returnIso,
      })

      setIsConfirmOpen(false)
      resetForm()
      onCreated(
        `Peminjaman ${response.data.code} berhasil dicatat dengan status ${response.data.status}.`,
      )
    } catch (error) {
      setIsConfirmOpen(false)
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
    }
  }

  const canShowUnitCount =
    selectedItem !== null &&
    isScheduleValid &&
    !isUnitsLoading &&
    !unitsError &&
    borrowedDate !== '' &&
    returnDate !== ''

  return (
    <Modal
      open={open}
      title="Catat peminjaman"
      onClose={handleClose}
      closeDisabled={isSubmitting || isConfirmOpen}
      size="lg"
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
            form="create-loan-form"
            disabled={isSubmitting}
          >
            Catat peminjaman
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
        id="create-loan-form"
        className="space-y-3"
        onSubmit={handleSubmit}
        noValidate
      >
        <SearchPicker
          id="loan-user-search"
          label="Peminjam"
          placeholder="Cari username, email, atau telepon"
          query={userQuery}
          onQueryChange={handleUserQueryChange}
          isOpen={isUserListOpen}
          onOpenChange={setIsUserListOpen}
          selected={
            selectedUser
              ? {
                  title: selectedUser.username,
                  meta: userMeta(selectedUser),
                }
              : null
          }
          leading={
            selectedUser ? (
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700"
              >
                {selectedUser.username.charAt(0).toUpperCase()}
              </span>
            ) : null
          }
          onClear={clearSelectedUser}
          clearLabel="Ganti peminjam"
          options={users.map((option) => ({
            id: option.id,
            title: option.username,
            meta: userMeta(option),
          }))}
          isLoading={isUsersLoading}
          error={usersError}
          onSelect={(id) => {
            const found = users.find((option) => option.id === id)
            if (found) handleUserSelect(found)
          }}
          loadingLabel="Mencari pengguna..."
          emptyLabel="Pengguna tidak ditemukan."
          fieldError={fieldErrors.user}
          disabled={isSubmitting}
        />

        <SearchPicker
          id="loan-item-search"
          label="Barang"
          placeholder="Cari nama barang"
          query={itemQuery}
          onQueryChange={handleItemQueryChange}
          isOpen={isItemListOpen}
          onOpenChange={setIsItemListOpen}
          selected={
            selectedItem
              ? {
                  title: selectedItem.name,
                  meta: itemMeta(selectedItem),
                }
              : null
          }
          leading={
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700"
            >
              <Package className="h-4 w-4" />
            </span>
          }
          onClear={clearSelectedItem}
          clearLabel="Ganti barang"
          options={items.map((option) => ({
            id: option.id,
            title: option.name,
            meta: itemMeta(option),
          }))}
          isLoading={isItemsLoading}
          error={itemsError}
          onSelect={(id) => {
            const found = items.find((option) => option.id === id)
            if (found) handleItemSelect(found)
          }}
          loadingLabel="Mencari barang..."
          emptyLabel="Barang tidak ditemukan."
          fieldError={fieldErrors.item}
          disabled={isSubmitting}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {isAdmin ? (
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-gray-700">
                Tanggal pinjam
              </span>
              <div className="flex min-h-10 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
                <Clock
                  className="h-4 w-4 shrink-0 text-gray-400"
                  aria-hidden="true"
                />
                Sekarang (otomatis)
              </div>
              <p className="text-xs text-gray-500">
                Waktu mulai mengikuti saat peminjaman dicatat.
              </p>
            </div>
          ) : (
            <Input
              id="loan-borrowed-date"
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
          )}
          <Input
            id="loan-return-date"
            label="Tanggal kembali"
            type="datetime-local"
            value={returnDate}
            min={
              isAdmin
                ? minBorrowedDateTime
                : borrowedDate || minBorrowedDateTime
            }
            onChange={(event) => handleReturnDateChange(event.target.value)}
            error={fieldErrors.returnDate}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="block text-sm font-medium text-gray-700">
              Unit barang
            </span>
            {canShowUnitCount ? (
              <span className="text-xs text-gray-500">
                {units.length} unit tersedia
              </span>
            ) : null}
          </div>
          {!selectedItem ? (
            <Notice>
              Pilih barang terlebih dahulu untuk melihat unit yang tersedia.
            </Notice>
          ) : !borrowedDate || !returnDate ? (
            <Notice>
              Isi tanggal pinjam dan tanggal kembali untuk melihat unit yang
              tersedia.
            </Notice>
          ) : isBorrowedDatePast ? (
            <Notice tone="warning">
              Tanggal pinjam sudah lewat. Pilih waktu mulai sekarang atau
              setelahnya.
            </Notice>
          ) : !isScheduleOrderValid ? (
            <Notice tone="warning">
              Tanggal kembali harus setelah tanggal pinjam.
            </Notice>
          ) : isUnitsLoading ? (
            <div className="grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded-lg bg-gray-100"
                />
              ))}
            </div>
          ) : unitsError ? (
            <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-red-700">{unitsError}</p>
              <Button variant="secondary" onClick={refetchUnits}>
                Coba lagi
              </Button>
            </div>
          ) : units.length === 0 ? (
            <Notice tone="warning">
              Tidak ada unit tersedia pada jadwal tersebut. Coba ubah tanggal
              pinjam atau tanggal kembali.
            </Notice>
          ) : (
            <div className="grid max-h-48 gap-2 overflow-y-auto p-0.5 sm:grid-cols-2">
              {units.map((unit) => {
                const isSelected = selectedUnit?.id === unit.id

                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => handleUnitSelect(unit)}
                    aria-pressed={isSelected}
                    className={`flex min-h-14 w-full items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                        : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    {unit.imgUrl ? (
                      <img
                        src={unit.imgUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-md border border-gray-200 object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-400">
                        <Package className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-gray-500">Unit</span>
                      <span className="block truncate font-mono text-sm font-medium text-gray-900">
                        {unit.code}
                      </span>
                    </span>
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          )}

          {fieldErrors.unit ? (
            <p className="text-xs text-red-600">{fieldErrors.unit}</p>
          ) : null}
        </div>

        <Textarea
          id="loan-purpose"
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
        title="Catat peminjaman"
        confirmLabel="Ya, catat"
        loading={isSubmitting}
        onConfirm={() => void handleConfirmCreate()}
        onCancel={() => {
          if (!isSubmitting) setIsConfirmOpen(false)
        }}
        message={
          <div className="space-y-2">
            <p>Pastikan data peminjaman berikut sudah benar.</p>
            <dl className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-gray-50 p-2.5 text-sm">
              <SummaryRow label="Peminjam">{selectedUser?.username}</SummaryRow>
              <SummaryRow label="Barang">{selectedItem?.name}</SummaryRow>
              <SummaryRow label="Unit">
                <span className="font-mono">{selectedUnit?.code}</span>
              </SummaryRow>
              <SummaryRow label="Mulai">
                {isAdmin ? 'Sekarang (otomatis)' : formatDateTime(borrowedIso)}
              </SummaryRow>
              <SummaryRow label="Kembali">{formatDateTime(returnIso)}</SummaryRow>
              <SummaryRow label="Tujuan">
                <span className="font-normal">{purpose.trim()}</span>
              </SummaryRow>
            </dl>
          </div>
        }
      />
    </Modal>
  )
}