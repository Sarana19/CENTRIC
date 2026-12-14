import Marquee from "../../../core/components/Marquee"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { useAnnouncementBar } from "../hooks/useAnnouncementBar"

export default function AnnouncementBar() {
  const { isRTL } = useLanguage()
  const { messages, visible, loading } = useAnnouncementBar()

  if (!visible) return null

  return (
    <div className="flex h-8 items-center bg-ink font-label text-caption uppercase tracking-[0.15em] text-white">
      
      {!loading && (
        <div className="w-full">
          <Marquee items={messages} textDir={isRTL ? "rtl" : "ltr"} />
        </div>
      )}
    </div>
  )
}