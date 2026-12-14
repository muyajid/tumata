import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Modal } from '../../components/common/Modal'
import { ProgressBar } from '../../components/common/ProgressBar'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { exportItems } from '../../services/inventory'
import type { Department } from '../../types/department'
import type { Location } from '../../types/location'
import { downloadFile } from '../../utils/download'
import { getErrorMessage } from '../../utils/error'

export interface ExportItemsFilterOptions {
  departments: Department[]
  locations: Location[]
  isDepartmentsLoading: boolean
  isLocationsLoading: boolean
  departmentsError: string | null
  locationsError: string | null
  refetchDepartments: () => void
  refetchLocations: () => void
}

interface ExportItemsDialogProps {
  open: boolean
  onClose: () => void
  onExported: (message: string) => void
  filterOptions: ExportItemsFilterOptions
}

type ExportPhase = 'idle' | 'downloading' | 'done'

const DEFAULT_FILENAME = 'data-barang.xlsx'

export function ExportItemsDialog({
  open,
  onClose,
  onExported,
  filterOptions,
}: ExportItemsDialogProps) {
  const [departmentCode, setDepartmentCode] = useState('')
  const [locationCode, setLocationCode] = useState('')
  const [phase, setPhase] = useState<ExportPhase>('idle')
  const [progress, setProgress] = useState(0)
  const [exportedFilename, setExportedFilename] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const {
    departments,
    locations,
    isDepartmentsLoading,
    isLocationsLoading,
    departmentsError,
    locationsError,
    refetchDepartments,
    refetchLocations,
  } = filterOptions

  const isDownloading = phase === 'downloading'

  const departmentOptions: SelectOption[] = [
    {
      value: '',
      label: isDepartmentsLoading ? 'Memuat department...' : 'Semua department',
    },
    ...departments.map((department) => ({
      value: department.code,
      label: `${department.name} (${department.code})`,
    })),
  ]

  const locationOptions: SelectOption[] = [
    {
      value: '',
      label: isLocationsLoading ? 'Memuat lokasi...' : 'Semua lokasi',
    },
    ...locations.map((location) => ({
      value: location.code,
      label: `${location.name} (${location.code})`,
    })),
  ]

  function reset(): void {
    setDepartmentCode('')
    setLocationCode('')
    setPhase('idle')
    setProgress(0)
    setExportedFilename(null)
    setErrorMessage(null)
  }

  function handleClose(): void {
    if (isDownloading) return
    reset()
    onClose()
  }

  async function handleExport(): Promise<void> {
    setPhase('downloading')
    setProgress(0)
    setErrorMessage(null)
    setExportedFilename(null)

    try {
      const result = await exportItems(
        {
          departmentCode: departmentCode || undefined,
          locationCode: locationCode || undefined,
        },
        setProgress,
      )
      const filename = result.filename ?? DEFAULT_FILENAME

      downloadFile(result.blob, filename)
      setExportedFilename(filename)
      setPhase('done')
      onExported(`File ${filename} berhasil diunduh.`)
    } catch (error) {
      setPhase('idle')
      setErrorMessage(getErrorMessage(error))
    }
  }

  return (
    <Modal
      open={open}
      title="Export data barang"
      onClose={handleClose}
      closeDisabled={isDownloading}
      footer={
        phase === 'done' ? (
          <Button variant="secondary" onClick={handleClose}>
            Tutup
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isDownloading}
            >
              Batal
            </Button>
            <Button
              onClick={() => void handleExport()}
              loading={isDownloading}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export
            </Button>
          </>
        )
      }
    >
      {errorMessage ? (
        <Alert variant="error" className="mb-3">
          {errorMessage}
        </Alert>
      ) : null}

      {phase === 'done' ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center">
          <FileSpreadsheet
            className="h-5 w-5 text-emerald-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-emerald-800">
            Export berhasil
          </p>
          <p className="text-xs text-emerald-700">{exportedFilename}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="export-items-department"
                className="block text-sm font-medium text-gray-700"
              >
                Department
              </label>
              <Select
                id="export-items-department"
                label="Filter department export"
                value={departmentCode}
                onChange={(event) => setDepartmentCode(event.target.value)}
                options={departmentOptions}
                disabled={isDownloading || isDepartmentsLoading}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="export-items-location"
                className="block text-sm font-medium text-gray-700"
              >
                Lokasi
              </label>
              <Select
                id="export-items-location"
                label="Filter lokasi export"
                value={locationCode}
                onChange={(event) => setLocationCode(event.target.value)}
                options={locationOptions}
                disabled={isDownloading || isLocationsLoading}
                className="w-full"
              />
            </div>
          </div>

          {departmentsError ? (
            <button
              type="button"
              onClick={refetchDepartments}
              className="block text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
            >
              Gagal memuat department. Coba lagi
            </button>
          ) : null}

          {locationsError ? (
            <button
              type="button"
              onClick={refetchLocations}
              className="block text-left text-xs font-medium text-red-600 underline-offset-2 hover:underline"
            >
              Gagal memuat lokasi. Coba lagi
            </button>
          ) : null}

          {isDownloading ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Menyiapkan file...</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar
                value={progress}
                label="Progres export barang"
              />
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              Kosongkan filter untuk mengekspor semua barang. File berformat
              XLSX.
            </p>
          )}
        </div>
      )}
    </Modal>
  )
}
