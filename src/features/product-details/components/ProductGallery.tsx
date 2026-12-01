import { useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SafeImage from "../../../core/components/SafeImage";
import { useLanguage } from "../../../core/hooks/useLanguage";
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images";
interface ProductGalleryProps {
  readonly images: readonly string[];
  readonly alt: string;
}

const ARROW =
  "absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center bg-card/90 text-ink shadow-sm transition-colors hover:bg-card md:grid";

export default function ProductGallery({ images, alt }: ProductGalleryProps) {
  const { t, isRTL } = useLanguage();
  const [active, setActive] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = images.length;

  const go = (delta: number) => setActive((i) => (i + delta + count) % count);

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || count < 2) return;

    const dx = event.changedTouches[0].clientX - start;
    if (Math.abs(dx) < 40) return;

    const forward = isRTL ? dx > 0 : dx < 0;
    go(forward ? 1 : -1);
  }

  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative ${IMAGE_ASPECT_CLASS} w-full max-w-md overflow-hidden bg-panel lg:h-[clamp(20rem,calc(100dvh_-_var(--header-h)_-_10.5rem),40rem)] lg:w-auto lg:max-w-full`}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0].clientX;
        }}
        onTouchEnd={handleTouchEnd}
      >
        <SafeImage
          key={active}
          src={images[active]}
          alt={alt}
          loading="eager"
          className="h-full w-full object-cover"
        />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t("product.galleryPrev")}
              className={`${ARROW} start-3`}
            >
              <ChevronLeft size={20} className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t("product.galleryNext")}
              className={`${ARROW} end-3`}
            >
              <ChevronRight size={20} className="rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <>
          <div className="mt-3 hidden gap-2 md:flex">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${t("product.goToImage")} ${i + 1}`}
                aria-current={i === active}
                className={`${IMAGE_ASPECT_CLASS} w-14 overflow-hidden bg-panel transition-opacity ${
                  i === active
                    ? "ring-2 ring-ink"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                <SafeImage
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="mt-3 flex justify-center md:hidden">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${t("product.goToImage")} ${i + 1}`}
                aria-current={i === active}
                className="p-2"
              >
                <span
                  className={`block size-2 rounded-full ${i === active ? "bg-ink" : "bg-line"}`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
