import { Minus, Plus } from "lucide-react"
import { useLanguage } from "../hooks/useLanguage"

interface QuantityStepperProps {
  readonly value: number
  readonly min?: number
  readonly max?: number
  readonly onChange: (value: number) => void
}

const BTN =
  "grid size-10 place-items-center text-ink transition-colors hover:bg-panel disabled:opacity-30 disabled:hover:bg-transparent"

export default function QuantityStepper({ value, min = 1, max = 99, onChange }: QuantityStepperProps) {
  const { t } = useLanguage()

  return (
    <div
      role="group"
      aria-label={t("common.quantity")}
      className="inline-flex items-center border border-line bg-card"
    >
      <button
        type="button"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        aria-label={t("common.decrease")}
        className={BTN}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-label text-label">
        {value}
      </span>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label={t("common.increase")}
        className={BTN}
      >
        <Plus size={14} />
      </button>
    </div>
  )
}