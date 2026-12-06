import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { Modal } from '../../components/common/Modal'
import { ProgressBar } from '../../components/common/ProgressBar'
import { Select } from '../../components/common/Select'
import type { SelectOption } from '../../components/common/Select'
import { ROLES, isRole } from '../../constant/role'
import type { Role } from '../../constant/role'
import { exportUsers } from '../../services/user'
import type { Department } from '../../types/department'
import { downloadFile } from '../../utils/download'
import { getErrorMessage } from '../../utils/error'

interface ExportUsersDialogProps {
  open: boolean
  onClose: () => void
  departments: Department[]
  isDepartmentsLoading: boolean
  onExported: (message: string) => void
}

type ExportPhase = 'idle' | 'downloading' | 'done'

const DEFAULT_FILENAME = 'datapengguna.xlsx'

const roleOptions: SelectOption[] = [
  { value: '', label: 'Semua role' },
  { value: ROLES.SUPER_ADMIN, label: ROLES.SUPER_ADMIN },
  { value: ROLES.ADMIN, label: ROLES.ADMIN },
  { value: ROLES.USER, label: ROLES.USER },
]

export function ExportUsersDialog({
  open,
  onClose,
  departments,
  isDepartmentsLoading,
  onExported,
}: ExportUsersDialogProps) {
  const [role, setRole] = useState<Role | ''>('')
  const [departmentId, setDepartmentId] = useState('')
  const [phase, setPhase] = useState<ExportPhase>('idle')
  const [progress, setProgress] = useState(0)
  const [exportedFilename, setExportedFilename] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isDownloading = phase === 'downloading'

  const departmentOptions: SelectOption[] = [
    {
      value: '',
      label: isDepartmentsLoading
        ? 'Memuat department...'
        : 'Semua department',
    },
    ...departments.map((department) => ({
      value: department.id,
      label: `${department.name} (${department.code})`,
    })),
  ]

  function reset(): void {
    setRole('')
    setDepartmentId('')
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
      const result = await exportUsers(
        {
          role: role || undefined,
          departmentId: departmentId || undefined,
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
      title="Export data pengguna"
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
                htmlFor="export-role"
                className="block text-sm font-medium text-gray-700"
              >
                Role
              </label>
              <Select
                id="export-role"
                label="Filter role export"
                value={role}
                onChange={(event) =>
                  setRole(isRole(event.target.value) ? event.target.value : '')
                }
                options={roleOptions}
                disabled={isDownloading}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="export-department"
                className="block text-sm font-medium text-gray-700"
              >
                Department
              </label>
              <Select
                id="export-department"
                label="Filter department export"
                value={departmentId}
                onChange={(event) => setDepartmentId(event.target.value)}
                options={departmentOptions}
                disabled={isDownloading || isDepartmentsLoading}
                className="w-full"
              />
            </div>
          </div>

          {isDownloading ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Menyiapkan file...</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar
                value={progress}
                label="Progres export pengguna"
              />
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              Kosongkan filter untuk mengekspor semua pengguna. File berformat
              XLSX.
            </p>
          )}
        </div>
      )}
    </Modal>
  )
}
