import { Link } from "react-router-dom"
import { ArrowRight, Banknote, Clock, Package, ShoppingBag, Plus } from "lucide-react"
import ErrorState from "../../../../core/components/ErrorState"
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatPrice } from "../../../../core/utils/formatPrice"
import { ROUTES } from "../../../../app/routes/routes"
import AdminPageHeader from "../../shared/components/AdminPageHeader"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import { useAdminOrders } from "../../orders/hooks/useAdminOrders"
import RecentOrdersTable from "../components/RecentOrdersTable"
import StatCard from "../components/StatCard"
import { useDashboardStats } from "../hooks/useDashboardStats"

const RECENT_QUERY = {
  status: "all",
  governorate: "all",
  search: "",
  page: 1,
  pageSize: 5,
} as const

export default function AdminDashboardPage() {
  const { t, language } = useLanguage()
  const stats = useDashboardStats()
  const recent = useAdminOrders(RECENT_QUERY)
  const data = stats.data

  

  function renderRecent() {
    if (recent.isLoading) return <AdminTableSkeleton rows={5} />
    if (recent.isError) {
      return <div className="p-6"><ErrorState error={recent.error} onRetry={() => recent.refetch()} /></div>
    }
    if (!recent.data) return null
    return <RecentOrdersTable orders={recent.data.items} />
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow={t("admin.dashboard.eyebrow")}
        title={t("admin.dashboard.title")}
        actions={
          <>
            <Link to={ROUTES.adminOrders} className={BTN_OUTLINE}>
              {t("admin.dashboard.viewOrders")}
            </Link>
            <Link to={ROUTES.adminProductNew} className={`${BTN_PRIMARY} gap-2`}>
              <Plus size={16} />
              {t("admin.dashboard.addProduct")}
            </Link>
          </>
        }
      />

      {stats.isError && <ErrorState error={stats.error} onRetry={() => stats.refetch()} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("admin.dashboard.totalOrders")}
          icon={ShoppingBag}
          loading={stats.isLoading}
          value={data?.totalOrders}
          footer={t("admin.dashboard.totalOrdersNote")}
        />

        <StatCard
          label={t("admin.dashboard.pendingOrders")}
          icon={Clock}
          loading={stats.isLoading}
          value={<span className={data && data.pendingOrders > 0 ? "text-primary" : ""}>{data?.pendingOrders}</span>}
          footer={
            <Link
              to={`${ROUTES.adminOrders}?status=pending`}
              className="inline-flex items-center gap-1 underline-offset-4 hover:text-primary hover:underline"
            >
              {t("admin.dashboard.needsAction")}
              <ArrowRight size={14} className="rtl:rotate-180" />
            </Link>
          }
        />

        <StatCard
          label={t("admin.dashboard.totalProducts")}
          icon={Package}
          loading={stats.isLoading}
          value={
            data && (
              <>
                {data.activeProducts}{" "}
                <span className="text-body font-medium text-muted">
                  {t("admin.dashboard.activeStyles")}
                </span>
              </>
            )
          }
          footer={
            data && (
              <>
                {t("admin.dashboard.inStockOf")
                  .replace("{{inStock}}", String(data.productsInStock))
                  .replace("{{active}}", String(data.activeProducts))}
                {data.lowStockProducts > 0 && (
                  <span className="block font-medium text-primary">
                    {t("admin.dashboard.lowStockCount").replace(
                      "{{count}}",
                      String(data.lowStockProducts)
                    )}
                  </span>
                )}
              </>
            )
          }
        />

        <StatCard
          label={t("admin.dashboard.totalRevenue")}
          icon={Banknote}
          loading={stats.isLoading}
          value={data && formatPrice(data.revenue, language)}
          footer={t("admin.dashboard.revenueNote")}
        />
      </div>

      <section className="border border-line bg-card">
        <h2 className="px-6 py-5 text-h4">{t("admin.dashboard.recent")}</h2>

        {renderRecent()}

        {recent.data && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 text-body-sm text-muted">
            <p>
              {t("admin.dashboard.showing")
                .replace("{{shown}}", String(recent.data.items.length))
                .replace("{{total}}", String(recent.data.total))}
            </p>
            <Link
              to={ROUTES.adminOrders}
              className="inline-flex items-center gap-1 font-label text-caption font-bold uppercase tracking-wider text-ink underline-offset-4 hover:text-primary hover:underline"
            >
              {t("admin.dashboard.browse")}
              <ArrowRight size={14} className="rtl:rotate-180" />
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}