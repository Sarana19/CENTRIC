import { useLanguage } from "../../../../core/hooks/useLanguage"
import { ORDER_STATUSES, ORDER_STATUS_LABEL_KEYS, type OrderStatus } from "../constants/orders"
import type { OrderStatusCounts } from "../types"

interface OrderStatusTabsProps {
  readonly active: OrderStatus | "all"
  readonly counts: OrderStatusCounts | undefined
  readonly onChange: (status: OrderStatus | "all") => void
}

const TABS = ["all", ...ORDER_STATUSES] as const

export default function OrderStatusTabs({ active, counts, onChange }: OrderStatusTabsProps) {
  const { t } = useLanguage()

  return (
    <nav className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {TABS.map((tab) => {
        const isActive = tab === active
        const label = tab === "all" ? t("admin.orders.all") : t(ORDER_STATUS_LABEL_KEYS[tab])

        return (
          <button
            key={tab}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(tab)}
            className={`shrink-0 px-4 py-2.5 font-label text-caption font-bold uppercase tracking-[0.12em] transition-colors ${
              isActive ? "bg-ink text-white" : "bg-panel text-muted hover:text-ink"
            }`}
          >
            {label} ({counts?.[tab] ?? 0})
          </button>
        )
      })}
    </nav>
  )
}