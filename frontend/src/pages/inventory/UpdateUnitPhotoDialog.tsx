import { useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Camera, ImageIcon } from 'lucide-react'
import { Alert } from '../../components/common/Alert'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Loader } from '../../components/common/Loader'
import { Modal } from '../../components/common/Modal'
import { ProgressBar } from '../../components/common/ProgressBar'
import { updateUnitImage } from '../../services/inventory'
import type { ItemUnit } from '../../types/item'
import { getErrorMessage } from '../../utils/error'
import { compressImage, formatFileSize } from '../../utils/image'

interface UpdateUnitPhotoDialogProps {
  unit: ItemUnit
  onClose: () => void
  onUpdated: (message: string) => void
}

const optionClasses =
  'flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-700 focus-within:ring-2 focus-within:ring-blue-500 focus-within:outline-none has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 motion-reduce:transition-none'

export function UpdateUnitPhotoDialog({
  unit,
  onClose,
  onUpdated,
}: UpdateUnitPhotoDialogProps) {
  const [compressedFile, setCompressedFile] = useState<File | null>(null)
  const [originalSize, setOriginalSize] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  const isBusy = isCompressing || isUploading

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const selected = event.target.files?.[0] ?? null
    event.target.value = ''

    setErrorMessage(null)

    if (!selected) return

    if (!selected.type.startsWith('image/')) {
      setErrorMessage('File harus berupa gambar (JPG/PNG).')
      return
    }

    setCompressedFile(null)
    setOriginalSize(0)
    setPreviewUrl(null)
    setIsCompressing(true)

    try {
      const compressed = await compressImage(selected)
      setOriginalSize(selected.size)
      setCompressedFile(compressed)
      setPreviewUrl(URL.createObjectURL(compressed))
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal mengompres foto.',
      )
    } finally {
      setIsCompressing(false)
    }
  }

  function handleClose(): void {
    if (isBusy) return
    onClose()
  }

  async function handleUpload(): Promise<void> {
    if (!compressedFile) return

    setIsConfirmOpen(false)
    setIsUploading(true)
    setProgress(0)
    setErrorMessage(null)

    try {
      await updateUnitImage(unit.id, compressedFile, setProgress)
      onUpdated(`Foto unit ${unit.code} berhasil diperbarui.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <>
      <Modal
        open
        title="Update foto unit"
        onClose={handleClose}
        closeDisabled={isBusy || isConfirmOpen}
        size="sm"
        footer={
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
              loading={isUploading}
              disabled={!compressedFile || isBusy}
            >
              Simpan foto
            </Button>
          </>
        }
      >
        {errorMessage ? (
          <Alert variant="error" className="mb-3">
            {errorMessage}
          </Alert>
        ) : null}

        <div className="space-y-3">
          <div className="rounded-lg bg-gray-50 px-2.5 py-2 text-sm">
            <span className="text-gray-500">Unit: </span>
            <span className="font-medium text-gray-900">{unit.code}</span>
          </div>

          {unit.imgUrl ? (
            <div className="space-y-1">
              <p className="text-xs text-gray-500">Foto saat ini</p>
              <img
                src={unit.imgUrl}
                alt={`Foto unit ${unit.code} saat ini`}
                className="h-24 w-24 rounded-lg border border-gray-200 object-cover"
              />
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className={optionClasses}>
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              Pilih dari galeri
              <input
                type="file"
                accept="image/*"
                onChange={(event) => void handleFileChange(event)}
                disabled={isBusy}
                className="sr-only"
              />
            </label>

            <label className={optionClasses}>
              <Camera className="h-4 w-4" aria-hidden="true" />
              Ambil dari kamera
              <input
                type="file"
                accept="image/*"
                capture="user"
                onChange={(event) => void handleFileChange(event)}
                disabled={isBusy}
                className="sr-only"
              />
            </label>
          </div>

          {isCompressing ? (
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-2 text-sm text-gray-600">
              <Loader size="sm" label="Mengompres foto..." />
            </div>
          ) : null}

          {previewUrl && compressedFile ? (
            <div className="space-y-1">
              <p className="text-xs text-gray-500">Pratinjau foto baru</p>
              <img
                src={previewUrl}
                alt="Pratinjau foto unit yang akan diunggah"
                className="h-32 w-32 rounded-lg border border-gray-200 object-cover"
              />
              <p className="text-xs text-gray-500">
                Ukuran asli {formatFileSize(originalSize)} → setelah kompresi{' '}
                {formatFileSize(compressedFile.size)}
              </p>
            </div>
          ) : null}

          {isUploading ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Mengunggah foto...</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar value={progress} label="Progres upload foto unit" />
            </div>
          ) : null}
        </div>
      </Modal>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan foto unit?"
        message={`Foto kondisi unit ${unit.code} akan diperbarui.`}
        confirmLabel="Simpan"
        loading={isUploading}
        onConfirm={() => void handleUpload()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  )
}
