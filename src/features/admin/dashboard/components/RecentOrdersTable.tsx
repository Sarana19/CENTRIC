import { Link } from "react-router-dom"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatPhone } from "../../../../core/utils/formatPhone"
import { formatMoney } from "../../../../core/utils/formatPrice"
import { formatRecentDate } from "../../../../core/utils/formatDate"
import { ROUTES } from "../../../../app/routes/routes"
import type { Order } from "../../orders/types"

const TH = "px-4 py-3 text-start font-bold"

export default function RecentOrdersTable({ orders }: Readonly<{ orders: readonly Order[] }>) {
  const { t, language } = useLanguage()
  const labels = { today: t("admin.dashboard.today"), yesterday: t("admin.dashboard.yesterday") }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-start text-body-sm">
        <thead>
          <tr className="bg-panel font-label text-caption uppercase tracking-[0.12em] text-muted">
            <th className={TH}>{t("admin.dashboard.table.order")}</th>
            <th className={TH}>{t("admin.dashboard.table.customer")}</th>
            <th className={TH}>{t("admin.dashboard.table.items")}</th>
            <th className={TH}>{t("admin.dashboard.table.date")}</th>
            <th className={TH}>{t("admin.dashboard.table.total")}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

            return (
              <tr key={order.id} className="transition-colors hover:bg-panel/50">
                <td className="px-4 py-4 font-label font-bold">
                  <Link
                    to={ROUTES.adminOrder(order.orderNumber)}
                    dir="ltr"
                    className="inline-block underline-offset-4 hover:text-primary hover:underline"
                  >
                    #{order.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium">{order.customerName}</p>
                  <p dir="ltr" className="text-start text-caption text-muted">
                    {formatPhone(order.phone)}
                  </p>
                </td>
                <td className="px-4 py-4">
                  {itemCount === 1 ? t("cart.itemOne") : `${itemCount} ${t("cart.itemMany")}`}
                </td>
                <td className="px-4 py-4 text-muted">
                  {formatRecentDate(order.createdAt, language, labels)}
                </td>
                <td className="px-4 py-4 font-label font-bold">
                  {formatMoney(order.total, language)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}