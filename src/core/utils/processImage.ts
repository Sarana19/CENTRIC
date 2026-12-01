import { AppError } from "../errors/AppError"
import { FULL_IMAGE_WIDTH, IMAGE_RATIO, THUMB_IMAGE_WIDTH } from "../constants/images"

const ASPECT = IMAGE_RATIO.width / IMAGE_RATIO.height
const MAX_INPUT_BYTES = 15 * 1024 * 1024
const MAX_OUTPUT_BYTES = 500 * 1024 // Same limit as the bucket in Supabase
const QUALITIES = [0.8, 0.7, 0.6, 0.5]

// fill: Crop according to the rectangle specified  (using image coordinates)
// fit: The entire image on a white background
export type CropOptions =
  | { mode: "fill"; sx: number; sy: number; sw: number; sh: number }
  | { mode: "fit" }

export interface ProcessedImage {
  full: Blob
  thumb: Blob
  previewUrl: string
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

function toWebp(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new AppError("unknown"))),
      "image/webp",
      quality
    )
  })
}

// Crop from the center (default)
function centerCrop(bitmap: ImageBitmap) {
  const sh = Math.min(bitmap.height, bitmap.width / ASPECT)
  const sw = sh * ASPECT
  return { sx: (bitmap.width - sw) / 2, sy: (bitmap.height - sh) / 2, sw, sh }
}

function clampCrop(options: Extract<CropOptions, { mode: "fill" }>, bitmap: ImageBitmap) {
  const sw = Math.min(options.sw, bitmap.width)
  const sh = Math.min(options.sh, bitmap.height)
  return {
    sx: clamp(options.sx, 0, bitmap.width - sw),
    sy: clamp(options.sy, 0, bitmap.height - sh),
    sw,
    sh,
  }
}

function visibleSourceWidth(bitmap: ImageBitmap, options?: CropOptions) {
  if (options?.mode === "fill") return options.sw
  if (options?.mode === "fit") return Math.max(bitmap.width, bitmap.height * ASPECT)
  return centerCrop(bitmap).sw
}

async function render(bitmap: ImageBitmap, width: number, options?: CropOptions): Promise<Blob> {
  const height = Math.round(width / ASPECT)
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new AppError("unknown")
  ctx.imageSmoothingQuality = "high"

  if (options?.mode === "fit") {
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)
    const scale = Math.min(width / bitmap.width, height / bitmap.height)
    const dw = bitmap.width * scale
    const dh = bitmap.height * scale
    ctx.drawImage(bitmap, (width - dw) / 2, (height - dh) / 2, dw, dh)
  } else {
    const crop = options?.mode === "fill" ? clampCrop(options, bitmap) : centerCrop(bitmap)
    ctx.drawImage(bitmap, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height)
  }


  let blob = await toWebp(canvas, QUALITIES[0])
  for (const quality of QUALITIES.slice(1)) {
    if (blob.size <= MAX_OUTPUT_BYTES) break
    blob = await toWebp(canvas, quality)
  }
  return blob
}

export async function processImage(file: File, options?: CropOptions): Promise<ProcessedImage> {
  if (!file.type.startsWith("image/") || file.size > MAX_INPUT_BYTES) {
    throw new AppError("validation")
  }

  const bitmap = await createImageBitmap(file)
  try {
    const fullWidth = Math.max(1, Math.min(FULL_IMAGE_WIDTH, Math.round(visibleSourceWidth(bitmap, options))))
    const thumbWidth = Math.min(THUMB_IMAGE_WIDTH, fullWidth)

    const full = await render(bitmap, fullWidth, options)
    const thumb = await render(bitmap, thumbWidth, options)

    return { full, thumb, previewUrl: URL.createObjectURL(full) }
  } finally {
    bitmap.close()
  }
}