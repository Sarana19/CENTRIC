import { useLanguage } from "../../../core/hooks/useLanguage"
import type { SizeOption } from "../hooks/useVariantSelection"

interface SizePickerProps {
  readonly sizes: readonly SizeOption[]
  readonly selected: string | null
  readonly onSelect: (size: string) => void
}

export default function SizePicker({ sizes, selected, onSelect }: SizePickerProps) {
  const { t } = useLanguage()

  return (
    <div>
      <p className="font-label text-label uppercase tracking-[0.12em] text-muted">
        {t("product.size")}
        {selected && <span className="font-bold text-ink">: {selected}</span>}
      </p>

      <div className="mt-2 flex flex-wrap gap-2">
        {sizes.map(({ size, stock }) => {
          const isSelected = size === selected

          return (
            <button
              key={size}
              type="button"
              disabled={stock === 0}
              aria-pressed={isSelected}
              onClick={() => onSelect(size)}
              className={`min-w-24 border px-4 py-3 font-label text-label transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-muted disabled:line-through disabled:opacity-60 ${
                isSelected
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-card text-ink hover:border-ink"
              }`}
            >
              {size}
            </button>
          )
        })}
      </div>
    </div>
  )
}