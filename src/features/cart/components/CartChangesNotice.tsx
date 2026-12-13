import { AlertCircle } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { formatPieces } from "../../products/utils/productHelpers"
import { useCart } from "../hooks/useCart"
import type { CartChange } from "../types"

export default function CartChangesNotice() {
  const { t, language } = useLanguage()
  const { changes, dismissChanges } = useCart()

  if (changes.length === 0) return null

  function describe(change: CartChange) {
    const name = `${language === "ar" ? change.nameAr : change.nameEn} (${formatPieces(change.pieces, language)})`

    switch (change.type) {
      case "price":
        return t("cart.changes.price")
          .replace("{{name}}", name)
          .replace("{{from}}", formatPrice(change.from, language))
          .replace("{{to}}", formatPrice(change.to, language))
      case "removed":
        return t("cart.changes.removed").replace("{{name}}", name)
      case "quantity":
        return t("cart.changes.quantity")
          .replace("{{name}}", name)
          .replace("{{to}}", String(change.to))
    }
  }

  return (
    <div role="alert" className="border border-primary bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-primary" />

        <div className="min-w-0 flex-1">
          <p className="font-heading text-body font-bold">{t("cart.changes.title")}</p>
          <ul className="mt-2 flex flex-col gap-1 text-body-sm">
            {changes.map((change, index) => (
              <li key={`${change.packId}-${change.type}-${index}`}>{describe(change)}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={dismissChanges}
          className="shrink-0 px-2 py-1 font-label text-label font-bold uppercase tracking-wider text-ink transition-colors hover:text-primary"
        >
          {t("cart.changes.dismiss")}
        </button>
      </div>
    </div>
  )
}