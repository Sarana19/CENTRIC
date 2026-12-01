import { MessageCircle } from "lucide-react"
import { BTN_OUTLINE } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatPhone } from "../../../../core/utils/formatPhone"
import { buildWhatsAppLink } from "../../../../core/utils/whatsapp"
import { useCustomerHistory } from "../hooks/useCustomerHistory"
import type { Order } from "../types"

export default function RecipientCard({ order }: Readonly<{ order: Order }>) {
  const { t } = useLanguage()
  const { data: history } = useCustomerHistory(order.phone, order.orderNumber)

  const initials = order.customerName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()

  const whatsappLink = buildWhatsAppLink(order.phone.replace("+", ""))

  return (
    <section className="border border-line bg-card p-6">
      <h2 className="font-label text-caption font-bold uppercase tracking-[0.15em] text-muted">
        {t("admin.orders.details.customer")}
      </h2>

      <div className="mt-4 flex items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center bg-ink font-heading text-body font-bold text-white">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="font-heading text-body font-bold">{order.customerName}</p>
          {history && (
            <p className="text-body-sm text-muted">
              {history.previous === 0 ? (
                t("admin.orders.details.firstOrder")
              ) : (
                <>
                  {t("admin.orders.details.history")
                    .replace("{{previous}}", String(history.previous))
                    .replace("{{delivered}}", String(history.delivered))
                    .replace("{{cancelled}}", String(history.cancelled))}
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {history && history.cancelled > 0 && (
        <p className="mt-3 text-caption font-medium text-primary">
          {history.cancelled} / {history.previous}
        </p>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <a
          href={`tel:${order.phone}`}
          dir="ltr"
          className="font-label text-label font-bold transition-colors hover:text-primary"
        >
          {formatPhone(order.phone)}
        </a>
        <span className="bg-panel px-2 py-1 font-label text-caption uppercase tracking-wider text-muted">
          {t("admin.orders.details.mobile")}
        </span>
      </div>

      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className={`${BTN_OUTLINE} mt-4 w-full gap-2`}
      >
        <MessageCircle size={16} />
        {t("admin.orders.details.whatsapp")}
      </a>
    </section>
  )
}