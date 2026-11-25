import { SearchX } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_OUTLINE } from "../../../core/constants/styles"

export default function NoResults({ onReset }: Readonly<{ onReset: () => void }>) {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center">
      <SearchX size={32} className="text-muted" />
      <p className="text-body text-muted">{t("shop.noResults")}</p>
      <button type="button" onClick={onReset} className={BTN_OUTLINE}>
        {t("shop.clearFilters")}
      </button>
    </div>
  )
}