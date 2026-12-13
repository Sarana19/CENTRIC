import { useRef, useState } from "react";
import { Plus, Star, X } from "lucide-react";
import SafeImage from "../../../../core/components/SafeImage";
import {
  IMAGE_ASPECT_CLASS,
  IMAGE_RATIO,
} from "../../../../core/constants/images";
import { useLanguage } from "../../../../core/hooks/useLanguage";
import type { ProcessedImage } from "../../../../core/utils/processImage";
import { MAX_IMAGES } from "../constants/productForm";
import type { ImageItem } from "../types";
import ImageCropDialog from "../../shared/components/ImageCropDialog";
interface ImageUploaderProps {
  readonly images: readonly ImageItem[];
  readonly error?: string;
  readonly onChange: (images: ImageItem[]) => void;
}

export default function ImageUploader({
  images,
  error,
  onChange,
}: ImageUploaderProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const current = queue[0];

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setQueue(Array.from(files).slice(0, MAX_IMAGES - images.length));
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleConfirm(result: ProcessedImage) {
    onChange([
      ...images,
      {
        key: crypto.randomUUID(),
        url: result.previewUrl,
        full: result.full,
        thumb: result.thumb,
        sizeKb: Math.round(result.full.size / 1024),
      },
    ]);
    setQueue((prev) => prev.slice(1));
  }

  const makePrimary = (key: string) => {
    const picked = images.find((image) => image.key === key);
    if (picked)
      onChange([picked, ...images.filter((image) => image.key !== key)]);
  };

  return (
    <div>
      <p className="text-body-sm text-muted">
        {t("admin.products.form.imagesHint")
          .replace("{{max}}", String(MAX_IMAGES))
          .replace("{{ratio}}", `${IMAGE_RATIO.width}:${IMAGE_RATIO.height}`)}
      </p>

      <div id="product-images" className="mt-4 grid grid-cols-2 gap-3">
        {images.map((image, index) => (
          <div key={image.key} className="relative">
            <SafeImage
              src={image.url}
              alt=""
              className={`${IMAGE_ASPECT_CLASS} w-full bg-panel object-cover`}
            />

            {index === 0 && (
              <span className="absolute start-2 top-2 bg-ink px-2 py-1 font-label text-caption font-bold uppercase text-white">
                {t("admin.products.form.primary")}
              </span>
            )}

            {image.sizeKb !== undefined && (
              <span className="absolute bottom-10 start-2 bg-card/90 px-1.5 py-0.5 font-label text-caption text-muted">
                WebP · {image.sizeKb} KB
              </span>
            )}

            <div className="mt-1 flex items-center justify-between">
              {index === 0 ? (
                <span />
              ) : (
                <button
                  type="button"
                  onClick={() => makePrimary(image.key)}
                  className="inline-flex h-9 items-center gap-1 font-label text-caption font-bold uppercase tracking-wider text-muted transition-colors hover:text-ink"
                >
                  <Star size={14} />
                  {t("admin.products.form.makePrimary")}
                </button>
              )}
              <button
                type="button"
                aria-label={t("admin.products.form.removeImage")}
                onClick={() =>
                  onChange(images.filter((item) => item.key !== image.key))
                }
                className="grid size-9 place-items-center text-muted transition-colors hover:text-primary"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`grid ${IMAGE_ASPECT_CLASS} place-items-center border border-dashed border-line text-muted transition-colors hover:border-ink hover:text-ink`}
          >
            <span className="flex flex-col items-center gap-2 font-label text-caption font-bold uppercase tracking-wider">
              <Plus size={20} />
              {t("admin.products.form.upload")}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && (
        <p
          role="alert"
          aria-invalid="true"
          tabIndex={-1}
          className="mt-3 text-body-sm text-primary"
        >
          {error}
        </p>
      )}

      {current && (
        <ImageCropDialog
          key={`${current.name}-${current.size}-${current.lastModified}-${queue.length}`}
          file={current}
          onCancel={() => setQueue([])}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}
