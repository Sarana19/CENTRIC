import { Link } from "react-router-dom"
import { Ruler } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import { CATEGORIES } from "../../products/constants/categories"
import { SIZE_RANGE } from "../../products/constants/sizing"
import type { PackOption, Product } from "../../products/types"
import { formatPieces, getDiscountPercent } from "../../products/utils/productHelpers"

interface ProductInfoProps {
  readonly product: Product
  readonly pack: PackOption
}

export default function ProductInfo({ product, pack }: ProductInfoProps) {
  const { t, language } = useLanguage()
  const isAr = language === "ar"
  const category = CATEGORIES.find((c) => c.slug === product.category)
  const name = isAr ? product.nameAr : product.nameEn
  const description = isAr ? product.descriptionAr : product.descriptionEn
  const discount = getDiscountPercent(pack)

  return (
    <div>
      {category && (
        <Link
          to={`${ROUTES.shop}?category=${category.slug}`}
          className="font-label text-caption uppercase tracking-[0.2em] text-muted transition-colors hover:text-primary"
        >
          {t(category.labelKey)}
        </Link>
      )}

      <h1 className="mt-1 text-h3">{name}</h1>

      <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-heading">
        {pack.oldPrice && (
          <s className="text-body text-muted">{formatPrice(pack.oldPrice, language)}</s>
        )}
        <span className={`text-h4 font-bold ${pack.oldPrice ? "text-primary" : "text-ink"}`}>
          {formatPrice(pack.price, language)}
        </span>
        <span className="font-body text-body-sm text-muted">
          {formatPieces(pack.pieces, language)}
        </span>
        {discount > 0 && (
          <span
            dir="ltr"
            className="bg-primary px-2 py-1 font-label text-caption font-bold text-white"
          >
            -{discount}%
          </span>
        )}
      </p>

      <p className="mt-3 max-w-prose text-body text-muted">{description}</p>

      <p className="mt-3 inline-flex items-center gap-2 text-body-sm text-ink">
        <Ruler size={16} />
        {t("product.freeSize")
          .replace("{{from}}", String(SIZE_RANGE.from))
          .replace("{{to}}", String(SIZE_RANGE.to))}
      </p>
    </div>
  )
}