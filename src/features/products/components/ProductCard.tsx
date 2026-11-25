import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import SafeImage from "../../../core/components/SafeImage"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import type { Product } from "../types"

interface ProductCardProps {
  readonly product: Product
  readonly onQuickAdd?: (product: Product) => void
}

export default function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const { t, language } = useLanguage()
  const name = language === "ar" ? product.nameAr : product.nameEn
  const href = ROUTES.product(product.id)
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-panel">
        <Link to={href} aria-label={name} className="block h-full w-full">
          <SafeImage
            src={product.image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {discount > 0 && (
          <span
            dir="ltr"
            className="pointer-events-none absolute end-3 top-3 bg-primary px-2 py-1 font-label text-caption font-bold text-white"
          >
            -{discount}%
          </span>
        )}

        {/* TODO: نوصله بالسلة بعد ما نبني الـ Cart */}
        <button
          type="button"
          onClick={() => onQuickAdd?.(product)}
          className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-primary py-3 font-label text-label uppercase tracking-[0.15em] text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-within:translate-y-0 [@media(hover:none)]:translate-y-0"
        >
          {t("products.quickAdd")}
          <Plus size={16} />
        </button>
      </div>

      <Link to={href} className="mt-3 flex items-start justify-between gap-3">
        <h3 className="text-body-sm font-medium">{name}</h3>
        <span className="flex shrink-0 items-baseline gap-2 font-label text-label">
          {product.oldPrice && (
            <s className="text-caption text-muted">{formatPrice(product.oldPrice, language)}</s>
          )}
          <span className={product.oldPrice ? "text-primary" : "text-ink"}>
            {formatPrice(product.price, language)}
          </span>
        </span>
      </Link>
    </div>
  )
}