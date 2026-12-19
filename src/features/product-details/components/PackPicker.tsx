import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import type { PackOption } from "../../products/types"
import { formatPieces, getPricePerPiece, isPackAvailable } from "../../products/utils/productHelpers"

interface PackPickerProps {
  readonly packs: readonly PackOption[]
  readonly stockUnits: number
  readonly selectedId: string
  readonly bestValueId: string | null
  readonly onSelect: (id: string) => void
}

export default function PackPicker({ packs, stockUnits, selectedId, bestValueId, onSelect }: PackPickerProps) {
  const { t, language } = useLanguage()
  const sorted = [...packs].sort((a, b) => a.pieces - b.pieces)

  return (
    <div>
      <p className="font-label text-label uppercase tracking-[0.12em] text-muted">
        {t("product.pack")}
      </p>

      <div role="radiogroup" aria-label={t("product.pack")} className="mt-2 grid grid-cols-2 gap-2">
        {sorted.map((pack) => {
          const selected = pack.id === selectedId
          const soldOut = !isPackAvailable(stockUnits, pack)
          const isBest = pack.id === bestValueId
          const perPiece = formatPrice(getPricePerPiece(pack), language, 1)

          return (
            <button
              key={pack.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={soldOut}
              onClick={() => onSelect(pack.id)}
              className={`relative flex flex-col items-start gap-0.5 border bg-card p-3 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                selected ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink"
              }`}
            >
              <span className="font-label text-label font-bold">
                {formatPieces(pack.pieces, language)}
              </span>

              <span className="flex flex-wrap items-baseline gap-x-2">
                <span
                  className={`font-heading text-body font-bold ${
                    pack.oldPrice ? "text-primary" : "text-ink"
                  }`}
                >
                  {formatPrice(pack.price, language)}
                </span>
                {pack.oldPrice && (
                  <s className="text-caption text-muted">{formatPrice(pack.oldPrice, language)}</s>
                )}
              </span>

              <span className="text-caption text-muted">
                {t("product.perPiece").replace("{{price}}", perPiece)}
              </span>

              {(soldOut || isBest) && (
                <span
                  className={`absolute end-2 top-2 px-1.5 py-0.5 font-label text-caption font-bold uppercase text-white ${
                    soldOut ? "bg-muted" : "bg-primary"
                  }`}
                >
                  {soldOut ? t("products.soldOut") : t("product.bestValue")}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}