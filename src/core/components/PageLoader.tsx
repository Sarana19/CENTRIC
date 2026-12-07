import { Loader2 } from "lucide-react"
import { useLanguage } from "../hooks/useLanguage"

export default function PageLoader() {
  const { t } = useLanguage()

  return (
    <div role="status" aria-live="polite" className="grid min-h-[50vh] place-items-center text-muted">
      <span className="flex items-center gap-3 font-label text-label uppercase tracking-wider">
        <Loader2 size={20} className="animate-spin" />
        {t("common.loading")}
      </span>
    </div>
  )
}