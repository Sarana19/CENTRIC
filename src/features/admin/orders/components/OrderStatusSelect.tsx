import { ChevronDown } from "lucide-react"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL_KEYS,
  ORDER_STATUS_STYLE,
  type OrderStatus,
} from "../constants/orders"

interface OrderStatusSelectProps {
  readonly value: OrderStatus
  readonly onChange: (status: OrderStatus) => void
  readonly disabled?: boolean
  readonly large?: boolean
}

export default function OrderStatusSelect({
  value,
  onChange,
  disabled = false,
  large = false,
}: OrderStatusSelectProps) {
  const { t } = useLanguage()

  return (
    <div className="relative inline-block">
      <select
        value={value}
        disabled={disabled}
        aria-label={t("admin.orders.table.status")}
        onChange={(e) => {
          const next = ORDER_STATUSES.find((status) => status === e.target.value)
          if (next) onChange(next)
        }}
        className={`cursor-pointer appearance-none font-label font-bold uppercase tracking-wider outline-none transition-opacity disabled:cursor-not-allowed disabled:opacity-60 ${
          large
            ? "min-w-48 border border-line bg-card py-3 ps-4 pe-10 text-label text-ink"
            : `py-1.5 ps-3 pe-8 text-caption ${ORDER_STATUS_STYLE[value]}`
        }`}
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status} className="bg-card text-ink no-underline">
            {t(ORDER_STATUS_LABEL_KEYS[status])}
          </option>
        ))}
      </select>
      <ChevronDown
        size={large ? 16 : 12}
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${
          large ? "end-3" : "end-2"
        }`}
      />
    </div>
  )
}