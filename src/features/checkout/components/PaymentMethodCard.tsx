import { Banknote, Check } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"

// الدفع كاش بس، فمفيش اختيار: كارت مختار
export default function PaymentMethodCard() {
  const { t } = useLanguage()

  return (
    <section className="border border-line bg-card p-6 sm:p-8">
      <h2 className="font-label text-caption font-bold uppercase tracking-[0.12em] text-muted">
        {t("checkout.payment.title")}
      </h2>

      <div className="mt-4 flex items-center gap-4 border-2 border-ink p-4">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-white">
          <Check size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-body font-bold">{t("checkout.payment.cod")}</p>
          <p className="text-body-sm text-muted">{t("checkout.payment.codText")}</p>
        </div>
        <Banknote size={24} className="shrink-0 text-primary" />
      </div>
    </section>
  )
}