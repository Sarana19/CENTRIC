import { useEffect, useMemo, useRef, useState, type FocusEvent, type TouchEvent } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import SafeImage from "../../../core/components/SafeImage"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { usePrefersReducedMotion } from "../../../core/hooks/usePrefersReducedMotion"
import { DEFAULT_HERO_IMAGE, SLIDE_INTERVAL_MS } from "../constants/banners"
import { useHeroSlides } from "../hooks/useHeroSlides"

interface Slide {
  key: string
  src: string
  alt: string
  link?: string
}

const ARROW =
  "absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center bg-card/90 text-ink shadow-sm transition-colors hover:bg-card md:grid"

export default function HeroCarousel() {
  const { t, language, isRTL } = useLanguage()
  const { data: banners } = useHeroSlides()
  const reducedMotion = usePrefersReducedMotion()

  const [active, setActive] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const touchStartX = useRef<number | null>(null)


  const slides = useMemo<Slide[]>(
    () => [
      { key: "default", src: DEFAULT_HERO_IMAGE, alt: t("common.appName") },
      ...(banners ?? []).map((banner) => ({
        key: banner.id,
        src: banner.imageUrl,
        alt: language === "ar" ? banner.altAr : banner.altEn,
        link: banner.link,
      })),
    ],
    [banners, language, t]
  )

  const count = slides.length
  const index = active % count
  const autoPlay = count > 1 && !userPaused && !hovering && !focused && !reducedMotion

  // next slide every few seconds, unless the user paused or is hovering/focusing
  useEffect(() => {
    if (!autoPlay) return
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((value) => (value + 1) % count)
    }, SLIDE_INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [autoPlay, count, index])

  const go = (delta: number) => setActive((index + delta + count) % count)

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStartX.current
    touchStartX.current = null
    if (start === null || count < 2) return

    const dx = event.changedTouches[0].clientX - start
    if (Math.abs(dx) < 40) return
    go((isRTL ? dx > 0 : dx < 0) ? 1 : -1)
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
  }

  // load only the current, previous and next slides to reduce memory usage
  const rendered = new Set([index, (index + 1) % count, (index - 1 + count) % count])

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t("home.carousel.label")}
      className={`relative w-full overflow-hidden bg-panel ${IMAGE_ASPECT_CLASS} lg:h-[min(100svh-8rem,calc((100vw-8rem)*0.625))]
  lg:aspect-auto`}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div aria-live={autoPlay ? "off" : "polite"}>
        {slides.map((slide, i) => {
          if (!rendered.has(i)) return null
          const isCurrent = i === index

          const image = (
            <SafeImage
              src={slide.src}
              alt={slide.alt}
              loading={i === 0 ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
          )

          return (
            <div
              key={slide.key}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
                isCurrent ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {slide.link ? (
                <Link to={slide.link} tabIndex={isCurrent ? 0 : -1} className="block h-full w-full">
                  {image}
                </Link>
              ) : (
                image
              )}
            </div>
          )
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={t("home.carousel.previous")}
            className={`${ARROW} start-3`}
          >
            <ChevronLeft size={20} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={t("home.carousel.next")}
            className={`${ARROW} end-3`}
          >
            <ChevronRight size={20} className="rtl:rotate-180" />
          </button>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-linear-to-t from-black/45 to-transparent px-3 pb-2 pt-8">
            <div className="flex">
              {slides.map((slide, i) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`${t("home.carousel.goTo")} ${i + 1}`}
                  aria-current={i === index}
                  className="p-2"
                >
                  <span
                    className={`block h-1.5 transition-all ${
                      i === index ? "w-6 bg-white" : "w-1.5 bg-white/50"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-label={userPaused ? t("home.carousel.play") : t("home.carousel.pause")}
              className="grid size-9 place-items-center text-white"
            >
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        </>
      )}
    </div>
  )
}