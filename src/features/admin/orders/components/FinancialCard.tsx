import { Banknote } from "lucide-react"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatMoney, formatPrice } from "../../../../core/utils/formatPrice"
import type { Order } from "../types"

export default function FinancialCard({ order }: Readonly<{ order: Order }>) {
  const { t, language } = useLanguage()

  return (
    <section className="border border-line bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-label text-caption font-bold uppercase tracking-[0.15em] text-muted">
          {t("admin.orders.details.payment")}
        </h2>
        <span className="flex items-center gap-1.5 font-label text-caption font-bold uppercase tracking-wider text-primary">
          <Banknote size={16} />
          {t("admin.orders.details.cod")}
        </span>
      </div>

      <dl className="mt-4 space-y-2 text-body-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t("admin.orders.details.subtotal")}</dt>
          <dd>{formatMoney(order.subtotal, language)}</dd>
        </div>
        {order.discountAmount > 0 && (
  <div className="flex justify-between gap-4">
    <dt className="text-muted">
      {t("admin.orders.details.discount")}
      {order.discountCode && (
        <span dir="ltr" className="ms-2 font-label text-caption font-bold text-ink">
        {order.discountCode} · {t("discount.ladder.turn").replace("{{n}}", String(order.discountStep))}
        </span>
      )}
    </dt>
    <dd className="text-primary">−{formatMoney(order.discountAmount, language)}</dd>
  </div>
)}
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t("admin.orders.details.deliveryFee")}</dt>
          <dd>
            {order.shippingFee === 0
              ? t("admin.orders.details.free")
              : formatPrice(order.shippingFee, language)}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex items-end justify-between gap-4 bg-panel p-4">
        <div>
          <p className="font-label text-caption font-bold uppercase tracking-wider">
            {t("admin.orders.details.totalPayable")}
          </p>
          <p className="mt-1 text-caption text-muted">{t("admin.orders.details.collect")}</p>
        </div>
        <p className="font-heading text-h3 font-bold">{formatMoney(order.total, language)}</p>
      </div>
    </section>
  )
}