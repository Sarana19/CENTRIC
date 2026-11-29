import { useLanguage } from "../../../core/hooks/useLanguage"
import ColorSwatch from "../../products/components/ColorSwatch"
import type { ColorKey } from "../../products/constants/colors"
import { getColorName } from "../../products/utils/productHelpers"
import type { ColorOption } from "../hooks/useVariantSelection"

interface ColorPickerProps {
  readonly colors: readonly ColorOption[]
  readonly selected: ColorKey | null
  readonly onSelect: (color: ColorKey) => void
}

export default function ColorPicker({ colors, selected, onSelect }: ColorPickerProps) {
  const { t, language } = useLanguage()

  return (
    <div>
      <p className="font-label text-label uppercase tracking-[0.12em] text-muted">
        {t("product.color")}:{" "}
        <span className="font-bold text-ink">
          {selected ? getColorName(selected, language) : ""}
        </span>
      </p>

      <div className="mt-2 flex flex-wrap gap-3">
        {colors.map(({ color, soldOut }) => {
          const name = getColorName(color, language)
          const isSelected = color === selected

          return (
            <button
              key={color}
              type="button"
              title={name}
              aria-pressed={isSelected}
              aria-label={soldOut ? `${name} – ${t("products.soldOut")}` : name}
              onClick={() => onSelect(color)}
              className={`relative grid size-10 place-items-center rounded-full border transition-colors ${
                isSelected ? "border-ink" : "border-line hover:border-muted"
              }`}
            >
              <ColorSwatch color={color} className={`size-7 ${soldOut ? "opacity-40" : ""}`} />
              {soldOut && (
                <span aria-hidden="true" className="absolute h-px w-8 rotate-45 bg-ink/60" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}