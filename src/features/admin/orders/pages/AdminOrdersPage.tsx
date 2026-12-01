import { useEffect, useMemo, useState } from "react"
import { ChevronDown } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import DebouncedSearchInput from "../../../../core/components/DebouncedSearchInput"
import ErrorState from "../../../../core/components/ErrorState"
import Pagination from "../../../../core/components/Pagination"
import { GOVERNORATES, type GovernorateKey } from "../../../../core/constants/governorates"
import { BTN_OUTLINE } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import AdminPageHeader from "../../shared/components/AdminPageHeader"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import OrderStatusTabs from "../components/OrderStatusTabs"
import OrdersTable from "../components/OrdersTable"
import { ORDERS_PAGE_SIZE, isActiveStatus, ORDER_STATUSES } from "../constants/orders"
import { useAdminOrders } from "../hooks/useAdminOrders"
import { useOrderStatusCounts } from "../hooks/useOrderStatusCounts"
import { useOrdersFilters } from "../hooks/useOrdersFilters"
import { useUpdateOrderStatus } from "../hooks/useUpdateOrderStatus"
import type { Order, OrdersQuery } from "../types"
import type { OrderStatus } from "../constants/orders"

export default function AdminOrdersPage() {
  const { t } = useLanguage()
  const {
    status, governorate, search, page,
    setStatus, setGovernorate, setSearch, setPage, reset,
  } = useOrdersFilters()
  const [searchKey, setSearchKey] = useState(0)
  const [pendingCancel, setPendingCancel] = useState<Order | null>(null)

  const query = useMemo<OrdersQuery>(
    () => ({ status, governorate, search, page, pageSize: ORDERS_PAGE_SIZE }),
    [status, governorate, search, page]
  )

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useAdminOrders(query)
  const { data: counts } = useOrderStatusCounts()
  const updateStatus = useUpdateOrderStatus()

  const total = data?.total ?? 0
  const totalPages = Math.ceil(total / ORDERS_PAGE_SIZE)
  const activeCount = counts
    ? ORDER_STATUSES.filter(isActiveStatus).reduce((sum, s) => sum + counts[s], 0)
    : 0

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages, setPage])

  function handleStatusChange(order: Order, next: OrderStatus) {
    if (next === order.status) return
    if (next === "cancelled") {
      setPendingCancel(order)
      return
    }
    updateStatus.mutate({ orderNumber: order.orderNumber, status: next })
  }

  function handleReset() {
    reset()
    setSearchKey((key) => key + 1)
  }

  function renderContent() {
    if (isLoading) return <AdminTableSkeleton rows={8} />
    if (isError) return <div className="p-6"><ErrorState error={error} onRetry={() => refetch()} /></div>

    if (!data || data.items.length === 0) {
      return (
        <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
          <p className="text-body text-muted">{t("admin.orders.empty")}</p>
          <button type="button" onClick={handleReset} className={BTN_OUTLINE}>
            {t("admin.orders.clearFilters")}
          </button>
        </div>
      )
    }

    return (
      <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}>
        <OrdersTable
          orders={data.items}
          updatingOrderNumber={
            updateStatus.isPending ? (updateStatus.variables?.orderNumber ?? null) : null
          }
          onStatusChange={handleStatusChange}
        />
      </div>
    )
  }

  const from = (page - 1) * ORDERS_PAGE_SIZE + 1
  const to = Math.min(page * ORDERS_PAGE_SIZE, total)

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t("admin.orders.eyebrow")}
        title={t("admin.orders.title")}
        subtitle={t("admin.orders.subtitle")}
        actions={
          <div className="border border-line bg-card px-4 py-3">
            <p className="font-label text-caption uppercase tracking-[0.15em] text-muted">
              {t("admin.orders.live")}
            </p>
            <p className="mt-1 font-heading text-body font-bold">
              {counts?.all ?? 0} {t("admin.orders.totalShort")} /{" "}
              <span className="text-primary">
                {activeCount} {t("admin.orders.activeShort")}
              </span>
            </p>
          </div>
        }
      />

      <OrderStatusTabs active={status} counts={counts} onChange={setStatus} />

      <div className="flex flex-col gap-3 sm:flex-row">
        <DebouncedSearchInput
          key={searchKey}
          initialValue={search}
          onChange={setSearch}
          placeholder={t("admin.orders.searchPlaceholder")}
          label={t("admin.orders.search")}
          className="flex-1"
        />
        <div className="relative sm:w-56">
          <select
            value={governorate}
            aria-label={t("admin.orders.governorate")}
            onChange={(e) => {
              const next = GOVERNORATES.find((g) => g.key === e.target.value)?.key
              setGovernorate((next ?? "all") as GovernorateKey | "all")
            }}
            className="w-full appearance-none rounded-lg bg-panel py-2.5 ps-4 pe-10 text-body-sm outline-none ring-1 ring-transparent transition focus:ring-ink"
          >
            <option value="all">{t("admin.orders.allGovernorates")}</option>
            {GOVERNORATES.map((item) => (
              <option key={item.key} value={item.key}>
                {t(item.labelKey)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted"
          />
        </div>
      </div>

      {updateStatus.isError && (
        <p role="alert" className="border border-primary bg-primary/5 p-3 text-body-sm text-primary">
          {t(toAppError(updateStatus.error).messageKey)}
        </p>
      )}

      <div className="border border-line bg-card">{renderContent()}</div>

      {total > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-sm text-muted">
            {t("admin.orders.showing")
              .replace("{{from}}", String(from))
              .replace("{{to}}", String(to))
              .replace("{{total}}", String(total))}
          </p>
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(next) => {
              setPage(next)
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            className=""
          />
        </div>
      )}

      <ConfirmDialog
        open={pendingCancel !== null}
        title={t("admin.orders.cancelDialog.title")}
        message={t("admin.orders.cancelDialog.message")}
        confirmLabel={t("admin.orders.cancelDialog.confirm")}
        cancelLabel={t("admin.orders.cancelDialog.keep")}
        pending={updateStatus.isPending}
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => {
          if (!pendingCancel) return
          updateStatus.mutate(
            { orderNumber: pendingCancel.orderNumber, status: "cancelled" },
            { onSettled: () => setPendingCancel(null) }
          )
        }}
      />
    </div>
  )
}