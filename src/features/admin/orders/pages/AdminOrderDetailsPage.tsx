import { Link, useParams } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import ErrorState from "../../../../core/components/ErrorState"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import NotFoundPage from "../../../../core/pages/NotFoundPage"
import { formatFullDateTime } from "../../../../core/utils/formatDate"
import { ROUTES } from "../../../../app/routes/routes"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import DeliveryCard from "../components/DeliveryCard"
import FinancialCard from "../components/FinancialCard"
import OrderItemsCard from "../components/OrderItemsCard"
import OrderStatusPanel from "../components/OrderStatusPanel"
import RecipientCard from "../components/RecipientCard"
import { useAdminOrder } from "../hooks/useAdminOrder"

export default function AdminOrderDetailsPage() {
  const { t, language } = useLanguage()
  const { orderNumber } = useParams()
  const { data: order, isLoading, isError, error, refetch } = useAdminOrder(orderNumber)

  if (isLoading) return <div className="border border-line bg-card"><AdminTableSkeleton rows={6} /></div>

  if (isError) {
    if (toAppError(error).kind === "notFound") return <NotFoundPage />
    return <ErrorState error={error} onRetry={() => refetch()} />
  }

  if (!order) return <NotFoundPage />

  return (
    <div className="flex flex-col gap-6">
      <Link
        to={ROUTES.adminOrders}
        className="inline-flex items-center gap-2 font-label text-caption font-bold uppercase tracking-[0.15em] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {t("admin.orders.details.back")}
      </Link>

      <header className="flex flex-col gap-5 border border-line bg-card p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 font-label text-caption uppercase tracking-[0.2em] text-muted">
            <span className="size-2 bg-primary" />
            {t("admin.orders.details.title")}
          </p>
          <h1 dir="ltr" className="mt-2 text-start text-h2">
            #{order.orderNumber}
          </h1>
          <p className="mt-1 text-body-sm text-muted">
            {t("admin.orders.details.placed").replace(
              "{{date}}",
              formatFullDateTime(order.createdAt, language)
            )}
          </p>
        </div>

        <OrderStatusPanel order={order} />
      </header>

      {order.status === "cancelled" && (
        <p className="border border-line bg-panel p-3 text-body-sm text-muted">
          {t("admin.orders.details.cancelledNotice")}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex flex-col gap-6">
          <OrderItemsCard order={order} />
          <FinancialCard order={order} />
        </div>
        <div className="flex flex-col gap-6">
          <RecipientCard order={order} />
          <DeliveryCard order={order} />
        </div>
      </div>
    </div>
  )
}