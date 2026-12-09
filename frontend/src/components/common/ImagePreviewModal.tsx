import { Modal } from './Modal'

interface ImagePreviewModalProps {
  src: string | null
  alt: string
  title?: string
  onClose: () => void
}

export function ImagePreviewModal({
  src,
  alt,
  title = 'Pratinjau foto',
  onClose,
}: ImagePreviewModalProps) {
  return (
    <Modal open={src !== null} title={title} onClose={onClose} size="lg">
      {src ? (
        <img
          src={src}
          alt={alt}
          className="mx-auto max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
        />
      ) : null}
    </Modal>
  )
}
