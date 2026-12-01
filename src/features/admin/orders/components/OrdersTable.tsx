import { Link } from "react-router-dom"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { GOVERNORATE_LABEL_KEYS } from "../../../../core/constants/governorates"
import { formatDateTime } from "../../../../core/utils/formatDate"
import { formatPhone } from "../../../../core/utils/formatPhone"
import { formatPrice } from "../../../../core/utils/formatPrice"
import { ROUTES } from "../../../../app/routes/routes"
import type { OrderStatus } from "../constants/orders"
import type { Order } from "../types"
import OrderStatusSelect from "./OrderStatusSelect"

interface OrdersTableProps {
  readonly orders: readonly Order[]
  readonly updatingOrderNumber: string | null
  readonly onStatusChange: (order: Order, status: OrderStatus) => void
}

const TH = "px-4 py-3 text-start font-bold"

export default function OrdersTable({ orders, updatingOrderNumber, onStatusChange }: OrdersTableProps) {
  const { t, language } = useLanguage()

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[56rem] text-start text-body-sm">
        <thead>
          <tr className="border-b border-line font-label text-caption uppercase tracking-[0.12em] text-muted">
            <th className={TH}>{t("admin.orders.table.order")}</th>
            <th className={TH}>{t("admin.orders.table.customer")}</th>
            <th className={TH}>{t("admin.orders.table.destination")}</th>
            <th className={TH}>{t("admin.orders.table.items")}</th>
            <th className={TH}>{t("admin.orders.table.total")}</th>
            <th className={TH}>{t("admin.orders.table.date")}</th>
            <th className={TH}>{t("admin.orders.table.status")}</th>
            <th className={TH}>{t("admin.orders.table.action")}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)

            return (
              <tr key={order.id} className={order.status === "cancelled" ? "opacity-60" : ""}>
                <td className="px-4 py-4 font-label font-bold">
                  <span dir="ltr" className="inline-block">
                    #{order.orderNumber}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium">{order.customerName}</p>
                  <p dir="ltr" className="text-start text-caption text-muted">
                    {formatPhone(order.phone)}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <p>{order.city}</p>
                  <p className="text-caption uppercase text-muted">
                    {t(GOVERNORATE_LABEL_KEYS[order.governorate])}
                  </p>
                </td>
                <td className="px-4 py-4">
                  {itemCount === 1 ? t("cart.itemOne") : `${itemCount} ${t("cart.itemMany")}`}
                </td>
                <td className="px-4 py-4 font-label font-bold">
                  {formatPrice(order.total, language)}
                </td>
                <td className="px-4 py-4 text-muted">{formatDateTime(order.createdAt, language)}</td>
                <td className="px-4 py-4">
                  <OrderStatusSelect
                    value={order.status}
                    disabled={updatingOrderNumber === order.orderNumber}
                    onChange={(status) => onStatusChange(order, status)}
                  />
                </td>
                <td className="px-4 py-4">
                  <Link
                    to={ROUTES.adminOrder(order.orderNumber)}
                    className="font-label text-caption font-bold uppercase tracking-wider underline-offset-4 hover:text-primary hover:underline"
                  >
                    {t("admin.orders.table.view")}
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}