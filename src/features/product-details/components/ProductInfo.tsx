import { Link } from "react-router-dom"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import { CATEGORIES } from "../../products/constants/categories"
import type { Product } from "../../products/types"
import { getDiscountPercent } from "../../products/utils/productHelpers"

export default function ProductInfo({ product }: Readonly<{ product: Product }>) {
  const { t, language } = useLanguage()
  const isAr = language === "ar"
  const category = CATEGORIES.find((c) => c.slug === product.category)
  const name = isAr ? product.nameAr : product.nameEn
  const description = isAr ? product.descriptionAr : product.descriptionEn
  const discount = getDiscountPercent(product)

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
        {product.oldPrice && (
          <s className="text-body text-muted">{formatPrice(product.oldPrice, language)}</s>
        )}
        <span className={`text-h4 font-bold ${product.oldPrice ? "text-primary" : "text-ink"}`}>
          {formatPrice(product.price, language)}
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
    </div>
  )
}