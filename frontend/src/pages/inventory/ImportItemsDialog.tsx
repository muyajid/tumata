import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Modal } from '../../components/common/Modal'
import { ProgressBar } from '../../components/common/ProgressBar'
import { importItems } from '../../services/inventory'
import type { ImportItemsResult } from '../../types/item'
import { getErrorMessage } from '../../utils/error'

interface ImportItemsDialogProps {
  open: boolean
  onClose: () => void
  onImported: (result: ImportItemsResult) => void
}

type ImportPhase = 'idle' | 'uploading' | 'processing' | 'done'

export function ImportItemsDialog({
  open,
  onClose,
  onImported,
}: ImportItemsDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<ImportPhase>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ImportItemsResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const isBusy = phase === 'uploading' || phase === 'processing'

  function reset(): void {
    setFile(null)
    setPhase('idle')
    setProgress(0)
    setResult(null)
    setErrorMessage(null)
    setIsConfirmOpen(false)
  }

  function handleClose(): void {
    if (isBusy) return
    reset()
    onClose()
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const selected = event.target.files?.[0] ?? null

    setResult(null)
    setErrorMessage(null)
    setPhase('idle')
    setProgress(0)

    if (!selected) {
      setFile(null)
      return
    }

    if (!selected.name.toLowerCase().endsWith('.xlsx')) {
      setFile(null)
      setErrorMessage('Format file tidak valid. Gunakan file .xlsx.')
      event.target.value = ''
      return
    }

    setFile(selected)
  }

  async function handleImport(): Promise<void> {
    if (!file) return

    setIsConfirmOpen(false)
    setPhase('uploading')
    setProgress(0)
    setErrorMessage(null)
    setResult(null)

    try {
      const response = await importItems(file, (percent) => {
        setProgress(percent)
        if (percent >= 100) setPhase('processing')
      })
      setResult(response.data)
      setPhase('done')
      onImported(response.data)
    } catch (error) {
      setPhase('idle')
      setErrorMessage(getErrorMessage(error))
    }
  }

  return (
    <>
      <Modal
        open={open}
        title="Import barang"
        onClose={handleClose}
        closeDisabled={isBusy}
        footer={
          result ? (
            <Button variant="secondary" onClick={handleClose}>
              Tutup
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={handleClose}
                disabled={isBusy}
              >
                Batal
              </Button>
              <Button
                onClick={() => setIsConfirmOpen(true)}
                loading={isBusy}
                disabled={!file}
              >
                Import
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

        {result ? (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-2 text-center">
                <p className="text-lg font-semibold text-gray-900">
                  {result.totalData}
                </p>
                <p className="text-xs text-gray-500">Total data</p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-center">
                <p className="text-lg font-semibold text-emerald-700">
                  {result.created}
                </p>
                <p className="text-xs text-emerald-700">Berhasil</p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-center">
                <p className="text-lg font-semibold text-amber-700">
                  {result.skipped}
                </p>
                <p className="text-xs text-amber-700">Dilewati</p>
              </div>
            </div>

            {result.skippedItem.length > 0 ? (
              <div className="max-h-40 overflow-y-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-xs">
                  <thead className="sticky top-0 bg-gray-50 text-left text-gray-500">
                    <tr>
                      <th scope="col" className="px-2 py-1.5">
                        Baris
                      </th>
                      <th scope="col" className="px-2 py-1.5">
                        Nama
                      </th>
                      <th scope="col" className="px-2 py-1.5">
                        Alasan
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {result.skippedItem.map((skipped) => (
                      <tr key={`${skipped.row}-${skipped.name}`}>
                        <td className="px-2 py-1.5 text-gray-500">
                          {skipped.row}
                        </td>
                        <td className="px-2 py-1.5 font-medium text-gray-900">
                          {skipped.name}
                        </td>
                        <td className="px-2 py-1.5 text-gray-500">
                          {skipped.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="import-items-file"
                className="block text-sm font-medium text-gray-700"
              >
                File data barang (.xlsx)
              </label>
              <input
                id="import-items-file"
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileChange}
                disabled={isBusy}
                className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-white text-sm text-gray-600 file:mr-3 file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50"
              />
              {file ? (
                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                  <FileSpreadsheet
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                  {file.name}
                </p>
              ) : null}
            </div>

            {isBusy ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {phase === 'processing'
                      ? 'Memproses data...'
                      : 'Mengunggah file...'}
                  </span>
                  <span>{progress}%</span>
                </div>
                <ProgressBar
                  value={progress}
                  indeterminate={phase === 'processing'}
                  label="Progres import barang"
                />
              </div>
            ) : null}

            <p className="text-xs text-gray-500">
              File harus berisi kolom: nama, jurusan (kode), lokasi (kode),
              pengadaan (tahun), deskripsi (opsional), dan jumlah.
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Import data barang?"
        message={`File ${file?.name ?? ''} akan diimpor. Data yang valid akan ditambahkan sebagai barang baru.`}
        confirmLabel="Import"
        loading={isBusy}
        onConfirm={() => void handleImport()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
