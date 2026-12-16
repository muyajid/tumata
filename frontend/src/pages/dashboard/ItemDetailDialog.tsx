import { useState } from 'react'
import { ChevronRight, Package } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Loader } from '../../components/common/Loader'
import { Modal } from '../../components/common/Modal'
import type { ToastVariant } from '../../components/common/Toast'
import { UNIT_STATUSES } from '../../constant/unit-status'
import { useItem } from '../../hooks/useItem'
import type { ItemDetail, ItemUnit } from '../../types/item'
import { UnitRow } from './UnitRow'
import { UserLoanForm } from './UserLoanForm'

export type ItemDialogMode = 'detail' | 'loan'

interface ItemDetailDialogProps {
  itemId: string
  initialMode?: ItemDialogMode
  onClose: () => void
  onNotify: (message: string, variant: ToastVariant) => void
  onCreated: () => void
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-medium text-gray-900">
        {value}
      </dd>
    </div>
  )
}

function ItemContent({
  item,
  units,
  availableCount,
}: {
  item: ItemDetail
  units: ItemUnit[]
  availableCount: number
}) {
  const prefix = item.name.trim().charAt(0).toUpperCase() || '?'

  return (
    <div>
      {/* Baris 1: prefix, nama barang, kode inventaris */}
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-base font-semibold text-blue-700 ring-1 ring-blue-100"
        >
          {prefix}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-gray-900">
            {item.name}
          </h3>
          <p className="mt-0.5 truncate font-mono text-xs text-gray-500">
            {item.code}
          </p>
        </div>
      </div>

      {/* Baris 2: deskripsi */}
      <p className="mt-3 text-sm leading-relaxed text-gray-600">
        {item.description?.trim() ? item.description : 'Tanpa deskripsi.'}
      </p>

      {/* Baris 3: informasi barang dalam grid 2x2 */}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border border-gray-200 bg-gray-50/60 p-3">
        <InfoCell label="Lokasi" value={item.location.name} />
        <InfoCell label="Department" value={item.department.code} />
        <InfoCell
          label="Tahun pengadaan"
          value={String(item.procurementYear)}
        />
        <InfoCell label="Jumlah unit" value={`${units.length} unit`} />
      </dl>

      {/* Baris 4: unit dan daftar unit */}
      <section className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-gray-900">Unit</h4>
          <Badge variant={availableCount > 0 ? 'green' : 'gray'}>
            {availableCount} unit tersedia
          </Badge>
        </div>

        {units.length === 0 ? (
          <div className="mt-2 flex flex-col items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-6 text-center">
            <Package className="h-5 w-5 text-gray-400" aria-hidden="true" />
            <p className="text-sm font-medium text-gray-900">Belum ada unit</p>
            <p className="text-xs text-gray-500">
              Barang ini belum memiliki unit.
            </p>
          </div>
        ) : (
          <ul className="mt-2 space-y-2">
            {units.map((unit) => (
              <UnitRow key={unit.id} unit={unit} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export function ItemDetailDialog({
  itemId,
  initialMode = 'detail',
  onClose,
  onNotify,
  onCreated,
}: ItemDetailDialogProps) {
  const { item, isLoading, error, refetch } = useItem(itemId)
  const [mode, setMode] = useState<ItemDialogMode>(initialMode)
  const [isSubmittingLoan, setIsSubmittingLoan] = useState(false)
  const [isLoanConfirmOpen, setIsLoanConfirmOpen] = useState(false)

  const units = item ? item.units.filter((unit) => !unit.isArchived) : []
  const availableCount = units.filter(
    (unit) => unit.status === UNIT_STATUSES.AVAILABLE,
  ).length
  const showLoanForm = mode === 'loan' && item !== null

  function handleClose(): void {
    if (isSubmittingLoan || isLoanConfirmOpen) return
    onClose()
  }

  function handleBorrow(): void {
    setMode('loan')
  }

  function handleBack(): void {
    if (isSubmittingLoan || isLoanConfirmOpen) return
    setMode('detail')
  }

  function handleLoanCreated(message: string): void {
    onNotify(message, 'success')
    onCreated()
    onClose()
  }

  const footer = showLoanForm ? (
    <>
      <Button
        variant="secondary"
        onClick={handleBack}
        disabled={isSubmittingLoan || isLoanConfirmOpen}
      >
        Kembali
      </Button>
      <Button
        type="submit"
        form="user-loan-form"
        disabled={isSubmittingLoan || isLoanConfirmOpen}
      >
        Ajukan peminjaman
      </Button>
    </>
  ) : (
    <>
      <Button
        variant="secondary"
        onClick={handleClose}
        disabled={isSubmittingLoan}
      >
        Tutup
      </Button>
      {item && mode === 'detail' ? (
        <Button onClick={handleBorrow} disabled={availableCount === 0}>
          Pinjam barang
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : null}
    </>
  )

  return (
    <Modal
      key={mode}
      open
      title={mode === 'loan' ? 'Ajukan peminjaman' : 'Detail barang'}
      onClose={handleClose}
      size={mode === 'loan' ? 'lg' : 'md'}
      closeDisabled={isSubmittingLoan || isLoanConfirmOpen}
      footer={footer}
    >
      {isLoading ? (
        <div className="flex min-h-40 items-center justify-center text-blue-600">
          <Loader
            label={
              mode === 'loan'
                ? 'Memuat data peminjaman...'
                : 'Memuat detail barang...'
            }
          />
        </div>
      ) : error ? (
        <div className="space-y-3">
          <Alert variant="error">{error}</Alert>
          <Button variant="secondary" onClick={refetch}>
            Coba lagi
          </Button>
        </div>
      ) : item ? (
        showLoanForm ? (
          <UserLoanForm
            item={item}
            onSubmittingChange={setIsSubmittingLoan}
            onConfirmOpenChange={setIsLoanConfirmOpen}
            onCreated={handleLoanCreated}
          />
        ) : (
          <ItemContent
            item={item}
            units={units}
            availableCount={availableCount}
          />
        )
      ) : (
        <div className="flex flex-col items-center gap-1 py-6 text-center">
          <Package className="h-5 w-5 text-gray-400" aria-hidden="true" />
          <p className="text-sm font-medium text-gray-900">
            Barang tidak ditemukan
          </p>
          <p className="text-xs text-gray-500">
            Data barang mungkin sudah dihapus atau tidak tersedia.
          </p>
        </div>
      )}
    </Modal>
  )
}
