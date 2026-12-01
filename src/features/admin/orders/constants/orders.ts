import type { TranslationKey } from "../../../../core/l10n"

export const ORDERS_PAGE_SIZE = 10

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABEL_KEYS: Record<OrderStatus, TranslationKey> = {
  pending: "admin.orders.status.pending",
  confirmed: "admin.orders.status.confirmed",
  processing: "admin.orders.status.processing",
  shipped: "admin.orders.status.shipped",
  delivered: "admin.orders.status.delivered",
  cancelled: "admin.orders.status.cancelled",
}

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-primary/10 text-primary",
  confirmed: "bg-panel text-ink",
  processing: "bg-line text-ink",
  shipped: "bg-ink text-white",
  delivered: "border border-line bg-card text-ink",
  cancelled: "bg-panel text-muted line-through",
}


export const isActiveStatus = (status: OrderStatus) =>
  status !== "delivered" && status !== "cancelled"