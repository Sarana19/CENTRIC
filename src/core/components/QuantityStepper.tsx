import { useState } from "react"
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
const toDigits = (text: string) =>
  text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660)).replace(/\D/g, "")

export default function QuantityStepper({ value, min = 1, max = 99, onChange }: QuantityStepperProps) {
  const { t } = useLanguage()
  const [draft, setDraft] = useState<string | null>(null) 

  function commit(text: string) {
    setDraft(null)
    const typed = Number.parseInt(toDigits(text), 10)
    if (!Number.isNaN(typed)) onChange(Math.min(max, Math.max(min, typed)))
  }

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
      <input
        type="text"
        inputMode="numeric"
        aria-label={t("common.quantity")}
        value={draft ?? String(value)}
        onChange={(event) => setDraft(toDigits(event.target.value))}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            commit(event.currentTarget.value)
          }
        }}
        className="w-12 bg-transparent text-center font-label text-label outline-none focus-visible:bg-panel"
      />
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