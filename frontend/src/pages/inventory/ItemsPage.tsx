import { useCallback, useState } from 'react'
import { Download, Eye, Package, Plus, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Pagination } from '../../components/common/Pagination'
import { Toast } from '../../components/common/Toast'
import type { ToastVariant } from '../../components/common/Toast'
import { ROLES } from '../../constant/role'
import { itemDetailPath } from '../../constant/routes'
import { useAuth } from '../../hooks/useAuth'
import { useItems } from '../../hooks/useItems'
import type { ImportItemsResult, Item } from '../../types/item'
import { CreateItemDialog } from './CreateItemDialog'
import { ExportItemsDialog } from './ExportItemsDialog'
import { ImportItemsDialog } from './ImportItemsDialog'

const PAGE_LIMIT = 10

function ItemIdentity({ item }: { item: Item }) {
  return (
    <div className="min-w-0">
      <p className="font-medium whitespace-nowrap text-gray-900">{item.name}</p>
      <p className="text-xs whitespace-nowrap text-gray-500">{item.code}</p>
    </div>
  )
}

function DepartmentCell({ item }: { item: Item }) {
  return (
    <div className="whitespace-nowrap">
      <p className="text-gray-900">{item.department.name}</p>
      <p className="text-xs text-gray-500">{item.department.code}</p>
    </div>
  )
}

function LocationCell({ item }: { item: Item }) {
  return (
    <div className="whitespace-nowrap">
      <p className="text-gray-900">{item.location.name}</p>
      <p className="text-xs text-gray-500">{item.location.code}</p>
    </div>
  )
}

function ItemMobileCard({ item }: { item: Item }) {
  return (
    <li className="space-y-2 border-b border-gray-100 p-3 last:border-b-0">
      <div className="flex items-start justify-between gap-2">
        <ItemIdentity item={item} />
        <Badge variant="blue">{item.quantity ?? 0} unit</Badge>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        <div>
          <dt className="text-gray-500">Department</dt>
          <dd className="font-medium text-gray-900">
            {item.department.name} ({item.department.code})
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Lokasi</dt>
          <dd className="font-medium text-gray-900">
            {item.location.name} ({item.location.code})
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Tahun</dt>
          <dd className="font-medium text-gray-900">{item.procurementYear}</dd>
        </div>
      </dl>
      <Link
        to={itemDetailPath(item.id)}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:min-h-9"
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
        Lihat
      </Link>
    </li>
  )
}

export function ItemsPage() {
  const { user } = useAuth()
  const isSuperAdmin = user?.role === ROLES.SUPER_ADMIN
  const [page, setPage] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [toast, setToast] = useState<{
    message: string
    variant: ToastVariant
  } | null>(null)
  const { items, pagination, isLoading, error, refetch } = useItems(
    page,
    PAGE_LIMIT,
  )

  const closeToast = useCallback(() => setToast(null), [])

  function handleCreated(message: string): void {
    setIsCreateOpen(false)
    setToast({ message, variant: 'success' })
    refetch()
  }

  function handleImported(result: ImportItemsResult): void {
    setToast({
      message: `Import selesai: ${result.created} barang ditambahkan, ${result.skipped} dilewati.`,
      variant: 'success',
    })
    refetch()
  }

  const startItem = pagination
    ? (pagination.page - 1) * pagination.limit + 1
    : 0
  const endItem = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.total)
    : 0

  return (
    <div className="space-y-3">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Barang</h1>
          <p className="text-sm text-gray-500">
            Data barang inventaris beserta department dan lokasinya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setIsExportOpen(true)}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export
          </Button>
          {isSuperAdmin ? (
            <>
              <Button
                variant="secondary"
                onClick={() => setIsImportOpen(true)}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Import
              </Button>
              <Button onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah barang
              </Button>
            </>
          ) : null}
        </div>
      </header>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
          <h2 className="text-sm font-medium text-gray-900">Daftar barang</h2>
          {pagination ? (
            <Badge variant="blue">{pagination.total} barang</Badge>
          ) : null}
        </div>

        {error ? (
          <div className="space-y-2 p-3">
            <Alert variant="error">{error}</Alert>
            <Button variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium tracking-wide text-gray-500 uppercase">
                  <tr>
                    <th scope="col" className="px-3 py-2">
                      Barang
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Department
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Lokasi
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Tahun
                    </th>
                    <th scope="col" className="px-3 py-2">
                      Unit
                    </th>
                    <th scope="col" className="px-3 py-2 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, rowIndex) => (
                      <tr key={rowIndex}>
                        {Array.from({ length: 6 }).map((__, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2">
                            <div className="h-4 w-full max-w-32 animate-pulse rounded bg-gray-100" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6">
                        <div className="flex flex-col items-center gap-1 text-center">
                          <Package
                            className="h-5 w-5 text-gray-400"
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-gray-900">
                            Belum ada barang
                          </p>
                          <p className="text-xs text-gray-500">
                            Data barang tidak ditemukan.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr
                        key={item.id}
                        className="transition-colors duration-150 hover:bg-gray-50 motion-reduce:transition-none"
                      >
                        <td className="px-3 py-2">
                          <ItemIdentity item={item} />
                        </td>
                        <td className="px-3 py-2">
                          <DepartmentCell item={item} />
                        </td>
                        <td className="px-3 py-2">
                          <LocationCell item={item} />
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                          {item.procurementYear}
                        </td>
                        <td className="px-3 py-2">
                          <Badge variant="blue">
                            {item.quantity ?? 0}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <Link
                            to={itemDetailPath(item.id)}
                            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none motion-reduce:transition-none sm:min-h-9"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            Lihat
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <li
                    key={index}
                    className="space-y-2 border-b border-gray-100 p-3 last:border-b-0"
                  >
                    <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
                  </li>
                ))
              ) : items.length === 0 ? (
                <li className="px-3 py-6">
                  <div className="flex flex-col items-center gap-1 text-center">
                    <Package
                      className="h-5 w-5 text-gray-400"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-gray-900">
                      Belum ada barang
                    </p>
                    <p className="text-xs text-gray-500">
                      Data barang tidak ditemukan.
                    </p>
                  </div>
                </li>
              ) : (
                items.map((item) => (
                  <ItemMobileCard key={item.id} item={item} />
                ))
              )}
            </ul>
          </>
        )}

        {pagination ? (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              Menampilkan {startItem}–{endItem} dari {pagination.total} barang
            </p>
            {pagination.totalPages > 1 ? (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
                disabled={isLoading}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      <CreateItemDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />

      <ImportItemsDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={handleImported}
      />

      <ExportItemsDialog
        open={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onExported={(message) =>
          setToast({ message, variant: 'success' })
        }
      />

      <Toast
        message={toast?.message ?? null}
        variant={toast?.variant}
        onClose={closeToast}
      />
    </div>
  )
}
