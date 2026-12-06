import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { Loader2 } from "lucide-react"
import { IMAGE_RATIO, MIN_SOURCE_WIDTH } from "../../../../core/constants/images"
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import {
  processImage,
  type CropOptions,
  type ProcessedImage,
} from "../../../../core/utils/processImage"

interface ImageCropDialogProps {
  readonly file: File
  readonly onCancel: () => void
  readonly onConfirm: (image: ProcessedImage) => void
}

type Mode = "fill" | "fit"
interface Size {
  width: number
  height: number
}

const FRAME_WIDTH = 280
const FRAME_HEIGHT = Math.round((FRAME_WIDTH * IMAGE_RATIO.height) / IMAGE_RATIO.width)
const FRAME_ASPECT = FRAME_WIDTH / FRAME_HEIGHT
const MAX_ZOOM = 3
const KEY_STEP = 12

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)


function getView(size: Size, mode: Mode, zoom: number, offset: { x: number; y: number }) {
  const baseScale =
    mode === "fit"
      ? Math.min(FRAME_WIDTH / size.width, FRAME_HEIGHT / size.height)
      : Math.max(FRAME_WIDTH / size.width, FRAME_HEIGHT / size.height)

  const scale = mode === "fit" ? baseScale : baseScale * zoom
  const displayWidth = size.width * scale
  const displayHeight = size.height * scale
  const maxX = mode === "fit" ? 0 : Math.max(0, (displayWidth - FRAME_WIDTH) / 2)
  const maxY = mode === "fit" ? 0 : Math.max(0, (displayHeight - FRAME_HEIGHT) / 2)

  return {
    scale,
    displayWidth,
    displayHeight,
    maxX,
    maxY,
    x: clamp(offset.x, -maxX, maxX),
    y: clamp(offset.y, -maxY, maxY),
  }
}

type View = ReturnType<typeof getView>

function getCropOptions(view: View, mode: Mode): CropOptions {
  if (mode === "fit") return { mode: "fit" }

  return {
    mode: "fill",
    sx: (view.displayWidth / 2 - FRAME_WIDTH / 2 - view.x) / view.scale,
    sy: (view.displayHeight / 2 - FRAME_HEIGHT / 2 - view.y) / view.scale,
    sw: FRAME_WIDTH / view.scale,
    sh: FRAME_HEIGHT / view.scale,
  }
}

export default function ImageCropDialog({ file, onCancel, onConfirm }: ImageCropDialogProps) {
  const { t } = useLanguage()
  const [url, setUrl] = useState<string | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [mode, setMode] = useState<Mode>("fill")
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [processing, setProcessing] = useState(false)
  const [processFailed, setProcessFailed] = useState(false)
  const drag = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null)

useEffect(() => {
  let cancelled = false // To ignore the result of the canceled StrictMode
  const objectUrl = URL.createObjectURL(file)
  setUrl(objectUrl)

  const image = new Image()
  image.onload = () => {
    if (!cancelled) setSize({ width: image.naturalWidth, height: image.naturalHeight })
  }
  image.onerror = () => {
    if (!cancelled) setLoadFailed(true)
  }
  image.src = objectUrl

  return () => {
    cancelled = true
    image.onload = null
    image.onerror = null
    URL.revokeObjectURL(objectUrl)
  }
}, [file]) 

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !processing) onCancel()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onCancel, processing])

  const view = size ? getView(size, mode, zoom, offset) : null


  const sourceWidth =
    size && view
      ? mode === "fit"
        ? Math.max(size.width, size.height * FRAME_ASPECT)
        : FRAME_WIDTH / view.scale
      : null

  const isLowRes = sourceWidth !== null && sourceWidth < MIN_SOURCE_WIDTH
  const isFarFromFrame =
    size !== null && mode === "fill" && Math.abs(Math.log(size.width / size.height / FRAME_ASPECT)) > Math.log(1.5)
  const ratioLabel = `${IMAGE_RATIO.width}:${IMAGE_RATIO.height}`

  function moveBy(dx: number, dy: number) {
    if (!view || mode === "fit") return
    setOffset({
      x: clamp(view.x + dx, -view.maxX, view.maxX),
      y: clamp(view.y + dy, -view.maxY, view.maxY),
    })
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!view || mode === "fit") return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointerX: event.clientX, pointerY: event.clientY, x: view.x, y: view.y }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || !view) return
    setOffset({
      x: clamp(start.x + event.clientX - start.pointerX, -view.maxX, view.maxX),
      y: clamp(start.y + event.clientY - start.pointerY, -view.maxY, view.maxY),
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [KEY_STEP, 0],
      ArrowRight: [-KEY_STEP, 0],
      ArrowUp: [0, KEY_STEP],
      ArrowDown: [0, -KEY_STEP],
    }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    moveBy(step[0], step[1])
  }

  async function handleConfirm() {
    if (!view || processing) return
    setProcessing(true)
    setProcessFailed(false)

    try {
      const result = await processImage(file, getCropOptions(view, mode))
      onConfirm(result)
    } catch {
      setProcessFailed(true)
      setProcessing(false)
    }
  }

  const modeButton = (value: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => {
        setMode(value)
        setOffset({ x: 0, y: 0 })
      }}
      className={`flex-1 px-3 py-2.5 font-label text-caption font-bold uppercase tracking-wider transition-colors ${
        mode === value ? "bg-ink text-white" : "bg-panel text-muted hover:text-ink"
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <button
        type="button"
        aria-label={t("admin.products.form.crop.cancel")}
        onClick={processing ? undefined : onCancel}
        className="absolute inset-0 bg-black/50"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto bg-card p-5 shadow-lg sm:p-6"
      >
        <h2 id="crop-title" className="text-h4">
          {t("admin.products.form.crop.title")}
        </h2>

        {loadFailed ? (
          <>
            <p role="alert" className="mt-4 text-body-sm text-primary">
              {t("admin.products.form.crop.loadFailed")}
            </p>
            <div className="mt-6 flex justify-end">
              <button type="button" onClick={onCancel} className={BTN_OUTLINE}>
                {t("admin.products.form.crop.cancel")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-1 text-body-sm text-muted">{t("admin.products.form.crop.hint")}</p>

            <div className="mt-4 flex justify-center">
              <div
                tabIndex={0}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
                onKeyDown={handleKeyDown}
                className="relative touch-none select-none overflow-hidden bg-white ring-1 ring-line"
                style={{
                  width: FRAME_WIDTH,
                  height: FRAME_HEIGHT,
                  cursor: mode === "fill" ? "grab" : "default",
                }}
              >
                {url && view ? (
                  <img
                    src={url}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute max-w-none"
                    style={{
                      width: view.displayWidth,
                      height: view.displayHeight,
                      left: "50%",
                      top: "50%",
                      transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px))`,
                    }}
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-muted">
                    <Loader2 size={24} className="animate-spin" />
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-1">
              {modeButton("fill", t("admin.products.form.crop.fill"))}
              {modeButton("fit", t("admin.products.form.crop.fit"))}
            </div>

            {mode === "fit" ? (
              <p className="mt-3 text-caption text-muted">{t("admin.products.form.crop.fitHint")}</p>
            ) : (
              <label className="mt-4 flex items-center gap-3">
                <span className="font-label text-caption font-bold uppercase tracking-wider text-muted">
                  {t("admin.products.form.crop.zoom")}
                </span>
                <input
                  type="range"
                  min={1}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1 accent-primary"
                />
              </label>
            )}

            {isLowRes && sourceWidth !== null && (
              <p className="mt-4 border-s-2 border-primary bg-primary/5 p-3 text-caption">
                {t("admin.products.form.crop.lowRes").replace(
                  "{{width}}",
                  String(Math.round(sourceWidth))
                )}
              </p>
            )}
            {isFarFromFrame && (
              <p className="mt-3 border-s-2 border-ink bg-panel p-3 text-caption">
                {t("admin.products.form.crop.wide").replace("{{ratio}}", ratioLabel)}
              </p>
            )}
            {processFailed && (
              <p role="alert" className="mt-3 text-caption text-primary">
                {t("admin.products.form.crop.processFailed")}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={onCancel} disabled={processing} className={BTN_OUTLINE}>
                {t("admin.products.form.crop.cancel")}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!view || processing}
                className={`${BTN_PRIMARY} gap-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary`}
              >
                {processing && <Loader2 size={16} className="animate-spin" />}
                {processing
                  ? t("admin.products.form.crop.processing")
                  : t("admin.products.form.crop.confirm")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}