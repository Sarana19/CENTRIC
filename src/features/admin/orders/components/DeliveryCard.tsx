import { MapPin } from "lucide-react"
import { GOVERNORATE_LABEL_KEYS } from "../../../../core/constants/governorates"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import type { Order } from "../types"

export default function DeliveryCard({ order }: Readonly<{ order: Order }>) {
  const { t } = useLanguage()

  return (
    <section className="border border-line bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-label text-caption font-bold uppercase tracking-[0.15em] text-muted">
          {t("admin.orders.details.delivery")}
        </h2>
        <MapPin size={18} className="text-primary" />
      </div>

      <div className="mt-4 bg-panel p-4 text-body-sm">
        <p className="font-medium">{order.address}</p>
        <p>
          {order.city}, {t(GOVERNORATE_LABEL_KEYS[order.governorate])}
        </p>
        <p className="text-muted">{t("admin.orders.details.country")}</p>
      </div>

      {order.notes && (
        <div className="mt-4 border-s-2 border-primary bg-primary/5 p-4">
          <p className="font-label text-caption font-bold uppercase tracking-wider text-primary">
            {t("admin.orders.details.notes")}
          </p>
          <p className="mt-1 text-body-sm">“{order.notes}”</p>
        </div>
      )}
    </section>
  )
}