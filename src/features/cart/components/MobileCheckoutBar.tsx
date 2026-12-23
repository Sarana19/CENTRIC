import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { formatMoney} from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import { useOrderTotals } from "../../discounts/hooks/useOrderTotals"

export default function MobileCheckoutBar({ subtotal }: Readonly<{ subtotal: number }>) {
  const { t, language } = useLanguage()
 const { total } = useOrderTotals(subtotal)
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <div>
        <p className="font-label text-caption uppercase tracking-wider text-muted">
  {t("cart.summary.total")}
</p>
<p className="font-heading text-h4 font-bold">{formatMoney(total, language)}</p>
      </div>
      <Link to={ROUTES.checkout} className={`${BTN_PRIMARY} gap-2`}>
        {t("cart.summary.checkout")}
        <ArrowRight size={16} className="rtl:rotate-180" />
      </Link>
    </div>
  )
}