const MAX_FILE_SIZE = 2 * 1024 * 1024
const MAX_DIMENSION = 1280

function loadImage(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file)
  const image = new Image()

  return new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('File gambar tidak dapat dibaca.'))
    }
    image.src = objectUrl
  })
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Gagal mengompres gambar.'))
      },
      'image/jpeg',
      quality,
    )
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export async function compressImage(
  file: File,
  maxSize = MAX_FILE_SIZE,
): Promise<File> {
  const image = await loadImage(file)
  const largestSide = Math.max(image.naturalWidth, image.naturalHeight)
  const scale = Math.min(1, MAX_DIMENSION / largestSide)

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Browser ini tidak mendukung pengolahan gambar.')
  }

  function draw(): void {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  }

  draw()

  let quality = 0.85
  let blob = await canvasToBlob(canvas, quality)

  while (blob.size > maxSize && quality > 0.4) {
    quality = Math.round((quality - 0.1) * 100) / 100
    blob = await canvasToBlob(canvas, quality)
  }

  let attempts = 0
  while (blob.size > maxSize && attempts < 3) {
    canvas.width = Math.max(1, Math.round(canvas.width * 0.75))
    canvas.height = Math.max(1, Math.round(canvas.height * 0.75))
    draw()
    blob = await canvasToBlob(canvas, 0.7)
    attempts += 1
  }

  if (blob.size > maxSize) {
    throw new Error(
      'Foto masih melebihi 2 MB setelah dikompres. Gunakan foto lain.',
    )
  }

  const baseName = file.name.replace(/\.[^.]+$/, '') || 'foto'
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' })
}
