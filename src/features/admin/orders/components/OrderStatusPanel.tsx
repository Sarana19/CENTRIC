import { useEffect, useState } from "react"
import { Check, Loader2 } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import { BTN_PRIMARY } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import type { OrderStatus } from "../constants/orders"
import { useUpdateOrderStatus } from "../hooks/useUpdateOrderStatus"
import type { Order } from "../types"
import OrderStatusSelect from "./OrderStatusSelect"

export default function OrderStatusPanel({ order }: Readonly<{ order: Order }>) {
  const { t } = useLanguage()
  const [selected, setSelected] = useState<OrderStatus>(order.status)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const update = useUpdateOrderStatus()

  useEffect(() => {
    setSelected(order.status)
  }, [order.status])

  function apply() {
    update.mutate(
      { orderNumber: order.orderNumber, status: selected },
      { onSettled: () => setConfirmCancel(false) }
    )
  }

  function handleUpdate() {
    if (selected === order.status) return
    if (selected === "cancelled") {
      setConfirmCancel(true)
      return
    }
    apply()
  }

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <p className="font-label text-caption uppercase tracking-[0.15em] text-muted">
        {t("admin.orders.details.status")}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <OrderStatusSelect
          large
          value={selected}
          disabled={update.isPending}
          onChange={(status) => {
            update.reset()
            setSelected(status)
          }}
        />
        <button
          type="button"
          onClick={handleUpdate}
          disabled={selected === order.status || update.isPending}
          className={`${BTN_PRIMARY} gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary`}
        >
          {update.isPending && <Loader2 size={16} className="animate-spin" />}
          {t("admin.orders.details.update")}
        </button>
      </div>

      {update.isSuccess && selected === order.status && (
        <p className="flex items-center gap-1.5 text-body-sm text-muted">
          <Check size={14} className="text-primary" />
          {t("admin.orders.details.updated")}
        </p>
      )}
      {update.isError && (
        <p role="alert" className="text-body-sm text-primary">
          {t(toAppError(update.error).messageKey)}
        </p>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title={t("admin.orders.cancelDialog.title")}
        message={t("admin.orders.cancelDialog.message")}
        confirmLabel={t("admin.orders.cancelDialog.confirm")}
        cancelLabel={t("admin.orders.cancelDialog.keep")}
        pending={update.isPending}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={apply}
      />
    </div>
  )
}