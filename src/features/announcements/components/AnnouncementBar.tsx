import Marquee from "../../../core/components/Marquee"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { useShippingText } from "../../../core/hooks/useShippingText"
import { useAnnouncements } from "../hooks/useAnnouncements"

export default function AnnouncementBar() {
  const { t, language, isRTL } = useLanguage()
  const shipping = useShippingText()
  const { data: offers } = useAnnouncements()

  const messages = [
  ...(offers ?? []).map((offer) =>
    language === "ar" ? offer.textAr : offer.textEn
  ),
  `${shipping.cheapest} — ${shipping.flat} · ${shipping.areas}`,
  t("cart.summary.cod"),
]

  return (
    <div className="flex h-8 items-center bg-ink font-label text-caption uppercase tracking-[0.15em] text-white">
      <div className="w-full">
        <Marquee items={messages} textDir={isRTL ? "rtl" : "ltr"} />
      </div>
    </div>
  )
}