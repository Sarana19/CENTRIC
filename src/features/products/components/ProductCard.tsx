import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import SafeImage from "../../../core/components/SafeImage"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import type { Product } from "../types"
import {
  formatPieces,
  getCardImage,
  getDefaultPack,
  getDiscountPercent,
  isSoldOut,
} from "../utils/productHelpers"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
interface ProductCardProps {
  readonly product: Product
  readonly onQuickAdd?: (product: Product) => void
}

export default function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const { t, language } = useLanguage()
  const name = language === "ar" ? product.nameAr : product.nameEn
  const href = ROUTES.product(product.id)
  const pack = getDefaultPack(product)
  const discount = getDiscountPercent(pack)
  const soldOut = isSoldOut(product)

  return (
    <div className="group">
      <div className={`relative ${IMAGE_ASPECT_CLASS} overflow-hidden bg-panel`}>
        <Link to={href} aria-label={name} className="block h-full w-full">
          <SafeImage
            src={getCardImage(product)}
            alt={name}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              soldOut ? "opacity-60" : ""
            }`}
          />
        </Link>

        {soldOut && (
          <span className="pointer-events-none absolute start-3 top-3 bg-ink px-2 py-1 font-label text-caption font-bold uppercase text-white">
            {t("products.soldOut")}
          </span>
        )}

        {discount > 0 && (
          <span
            dir="ltr"
            className="pointer-events-none absolute end-3 top-3 bg-primary px-2 py-1 font-label text-caption font-bold text-white"
          >
            -{discount}%
          </span>
        )}

        {!soldOut && (
          <button
            type="button"
            aria-label={t("products.quickAdd")}
            onClick={() => onQuickAdd?.(product)}
            className="absolute bottom-2 end-2 grid size-8 place-items-center rounded-md bg-primary text-white shadow-sm transition-colors hover:bg-primary-hover sm:bottom-0 sm:start-0 sm:end-0 sm:flex sm:size-auto sm:translate-y-full sm:items-center sm:justify-center sm:gap-2 sm:rounded-none sm:py-3 sm:text-label sm:uppercase sm:tracking-[0.15em] sm:shadow-none sm:transition-transform sm:duration-300 sm:group-hover:translate-y-0 sm:group-focus-within:translate-y-0 sm:[@media(hover:none)]:translate-y-0"
          >
            <span className="hidden sm:inline">{t("products.quickAdd")}</span>
            <Plus size={16} />
          </button>
        )}
      </div>

      <Link
        to={href}
        className="mt-3 flex flex-col gap-1 xl:flex-row xl:items-start xl:justify-between xl:gap-3"
      >
        <div className="min-w-0">
          <h3 className="text-body-sm font-medium">{name}</h3>
          <p className="mt-0.5 text-caption text-muted">{formatPieces(pack.pieces, language)}</p>
        </div>
        <span className="flex flex-wrap items-baseline gap-x-2 font-label text-label xl:shrink-0 xl:justify-end">
          {pack.oldPrice && (
            <s className="text-caption text-muted">{formatPrice(pack.oldPrice, language)}</s>
          )}
          <span className={pack.oldPrice ? "text-primary" : "text-ink"}>
            {formatPrice(pack.price, language)}
          </span>
        </span>
      </Link>
    </div>
  )
}