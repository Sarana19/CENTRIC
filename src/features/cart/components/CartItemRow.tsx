import { Link } from "react-router-dom"
import { Trash2 } from "lucide-react"
import QuantityStepper from "../../../core/components/QuantityStepper"
import SafeImage from "../../../core/components/SafeImage"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { formatPrice } from "../../../core/utils/formatPrice"
import { ROUTES } from "../../../app/routes/routes"
import { CATEGORIES } from "../../products/constants/categories"
import { formatPieces } from "../../products/utils/productHelpers"
import type { CartItem } from "../types"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
interface CartItemRowProps {
  readonly item: CartItem
  readonly maxQty: number 
  readonly onQuantityChange: (packId: string, quantity: number) => void
  readonly onRemove: (packId: string) => void
}


export default function CartItemRow({ item, maxQty, onQuantityChange, onRemove }: CartItemRowProps) {
  const { t, language } = useLanguage()
  const name = language === "ar" ? item.nameAr : item.nameEn
  const category = CATEGORIES.find((c) => c.slug === item.category)
  const href = ROUTES.product(item.productId)

  return (
    <li className="grid grid-cols-2 items-center gap-y-3 py-5 md:grid-cols-[minmax(0,1fr)_8rem_7rem] md:gap-x-4">
      <div className="col-span-2 flex gap-4 md:col-span-1">
        <Link to={href} className="block w-16 shrink-0 sm:w-20">
          <SafeImage
            src={item.image}
            alt={name}
            className={`${IMAGE_ASPECT_CLASS} w-full bg-panel object-cover`}
          />
        </Link>
        <div className="min-w-0">
          {category && (
            <p className="font-label text-caption uppercase tracking-[0.15em] text-muted">
              {t(category.labelKey)}
            </p>
          )}
          <Link
            to={href}
            className="mt-1 block text-body font-bold transition-colors hover:text-primary"
          >
            {name}
          </Link>
          <p className="mt-1 text-body-sm text-muted">
            {t("cart.pack")}: {formatPieces(item.pieces, language)}
          </p>
        </div>
      </div>

      <div className="md:justify-self-center">
        <QuantityStepper
          value={item.quantity}
          max={maxQty}
          onChange={(quantity) => onQuantityChange(item.packId, quantity)}
        />
      </div>

      <div className="flex flex-col items-end gap-1 justify-self-end">
        <p className="font-label text-label font-bold">
          {formatPrice(item.price * item.quantity, language)}
        </p>
        {item.quantity > 1 && (
          <p className="text-caption text-muted">
            {formatPrice(item.price, language)} × {item.quantity}
          </p>
        )}
        <button
          type="button"
          onClick={() => onRemove(item.packId)}
          aria-label={`${t("cart.remove")}: ${name}`}
          className="inline-flex h-10 items-center gap-1.5 px-1 font-label text-caption uppercase tracking-wider text-muted transition-colors hover:text-primary"
        >
          <Trash2 size={16} />
          <span className="hidden sm:inline">{t("cart.remove")}</span>
        </button>
      </div>
    </li>
  )
}