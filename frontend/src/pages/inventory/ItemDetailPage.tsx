import { useCallback, useState } from 'react'
import { ArrowLeft, Camera, Package, PackageX, Pencil } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import type { BadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ImagePreviewModal } from '../../components/common/ImagePreviewModal'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES } from '../../constant/role'
import { UNIT_STATUSES } from '../../constant/unit-status'
import type { UnitStatus } from '../../constant/unit-status'
import { ROUTES } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { useItem } from '../../hooks/useItem'
import type { ItemUnit } from '../../types/item'
import { EditItemDialog } from './EditItemDialog'
import { UpdateUnitPhotoDialog } from './UpdateUnitPhotoDialog'

const unitStatusVariant: Record<UnitStatus, BadgeVariant> = {
  [UNIT_STATUSES.AVAILABLE]: 'green',
  [UNIT_STATUSES.DAMAGED]: 'red',
  [UNIT_STATUSES.IN_MAINTENANCE]: 'amber',
}

interface InfoFieldProps {
  label: string
  value: string
  sub?: string
}

function InfoField({ label, value, sub }: InfoFieldProps) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="truncate font-medium text-gray-900">{value}</dd>
      {sub ? <dd className="text-xs text-gray-500">{sub}</dd> : null}
    </div>
  )
}

export function ItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>()
  const { item, isLoading, error, refetch } = useItem(itemId)
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const canUpdateUnitPhoto =
    user?.role === ROLES.SUPER_ADMIN || user?.role === ROLES.ADMIN
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [photoUnit, setPhotoUnit] = useState<ItemUnit | null>(null)
  const [previewUnit, setPreviewUnit] = useState<ItemUnit | null>(null)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)

  const closeToast = useCallback(() => setToast(null), [])

  function handleUpdated(message: string): void {
    setIsEditOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleUnitPhotoUpdated(message: string): void {
    setPhotoUnit(null)
    setToast({ message, variant: 'success' })
    refetch()
  }

  const units = item?.units ?? []

  return (
    <div className="space-y-3">
      <header className="space-y-1">
        <Link
          to={ROUTES.INVENTORY.ITEMS}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors duration-150 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Barang
        </Link>

        {isLoading ? (
          <div className="space-y-1.5">
            <div className="h-5 w-48 animate-pulse rounded bg-gray-100" />
            <div className="h-3 w-64 animate-pulse rounded bg-gray-100" />
          </div>
        ) : item ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">
                {item.name}
              </h1>
              <Badge variant="blue">{item.code}</Badge>
            </div>
            {isSuperAdmin ? (
              <Button onClick={() => setIsEditOpen(true)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit barang
              </Button>
            ) : null}
          </div>
        ) : (
          <h1 className="text-lg font-semibold text-gray-900">Detail Barang</h1>
        )}
        <p className="text-sm text-gray-500">
          Informasi barang beserta daftar unitnya.
        </p>
      </header>

      {error ? (
        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-3">
          <Alert variant="error">{error}</Alert>
          <Button variant="secondary" onClick={refetch}>
            Coba lagi
          </Button>
        </div>
      ) : !isLoading && !item ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col items-center gap-1 text-center">
            <PackageX className="h-5 w-5 text-gray-400" aria-hidden="true" />
            <p className="text-sm font-medium text-gray-900">
              Barang tidak ditemukan
            </p>
            <p className="text-xs text-gray-500">
              Data barang mungkin sudah dihapus atau tidak tersedia.
            </p>
            <Link
              to={ROUTES.INVENTORY.ITEMS}
              className="mt-1 inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none sm:min-h-0"
            >
              Kembali ke daftar barang
            </Link>
          </div>
        </div>
      ) : (
        <>
          <section className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="space-y-1.5">
                    <div className="h-3 w-16 animate-pulse rounded bg-gray-100" />
                    <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : item ? (
              <>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <InfoField
                    label="Department"
                    value={item.department.name}
                    sub={item.department.code}
                  />
                  <InfoField
                    label="Lokasi"
                    value={item.location.name}
                    sub={item.location.code}
                  />
                  <InfoField
                    label="Tahun pengadaan"
                    value={String(item.procurementYear)}
                  />
                  <InfoField
                    label="Jumlah unit"
                    value={`${units.length} unit`}
                  />
                </dl>
                {item.description ? (
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-500">Deskripsi</p>
                    <p className="text-sm text-gray-900">
                      {item.description}
                    </p>
                  </div>
                ) : null}
              </>
            ) : null}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
              <h2 className="text-sm font-medium text-gray-900">Unit</h2>
              {!isLoading ? (
                <Badge variant="blue">{units.length} unit</Badge>
              ) : null}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
                  <tr>
                    <th scope="col" className="px-3 py-2">
                      Kode unit
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Foto
                    </th>
                    {canUpdateUnitPhoto ? (
                      <th scope="col" className="px-3 py-2 text-right">
                        Aksi
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    Array.from({ length: 3 }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({
                          length: canUpdateUnitPhoto ? 4 : 3,
                        }).map((__, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : units.length === 0 ? (
                    <tr>
                      <td
                        colSpan={canUpdateUnitPhoto ? 4 : 3}
                        className="px-3 py-6"
                      >
                        <div className="flex flex-col items-center gap-1 text-center">
                          <Package
                            className="h-5 w-5 text-gray-400"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-gray-900">
                            Belum ada unit
                          </p>
                          <p className="text-xs text-gray-500">
                            Barang ini belum memiliki unit.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    units.map((unit) => (
                      <tr
                        key={unit.id}
                        className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                      >
                        <td className="px-3 py-2 font-medium whitespace-nowrap text-gray-900">
                          {unit.code}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap items-center gap-1">
                            <Badge variant={unitStatusVariant[unit.status]}>
                              {unit.status}
                            </Badge>
                            {unit.isArchived ? (
                              <Badge variant="gray">Arsip</Badge>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          {unit.imgUrl ? (
                            <button
                              type="button"
                              onClick={() => setPreviewUnit(unit)}
                              aria-label={`Lihat foto unit ${unit.code}`}
                              title="Lihat foto"
                              className="rounded-lg transition-transform duration-150 hover:scale-105 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100"
                            >
                              <img
                                src={unit.imgUrl}
                                alt={`Foto unit ${unit.code}`}
                                className="h-10 w-10 rounded-lg border border-gray-200 object-cover"
                              />
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </td>
                        {canUpdateUnitPhoto ? (
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => setPhotoUnit(unit)}
                              aria-label={`Update foto unit ${unit.code}`}
                              title="Update foto unit"
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:h-9 sm:w-9"
                            >
                              <Camera
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                          </td>
                        ) : null}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {isEditOpen && item ? (
        <EditItemDialog
          key={item.id}
          item={item}
          onClose={() => setIsEditOpen(false)}
          onUpdated={handleUpdated}
        />
      ) : null}

      {photoUnit ? (
        <UpdateUnitPhotoDialog
          key={photoUnit.id}
          unit={photoUnit}
          onClose={() => setPhotoUnit(null)}
          onUpdated={handleUnitPhotoUpdated}
        />
      ) : null}

      <ImagePreviewModal
        src={previewUnit?.imgUrl ?? null}
        alt={previewUnit ? `Foto unit ${previewUnit.code}` : ''}
        title={previewUnit ? `Foto unit ${previewUnit.code}` : undefined}
        onClose={() => setPreviewUnit(null)}
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />
    </div>
  )
}
