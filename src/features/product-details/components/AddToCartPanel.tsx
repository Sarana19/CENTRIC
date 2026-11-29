import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Banknote, Check, ShoppingBag } from "lucide-react"
import QuantityStepper from "../../../core/components/QuantityStepper"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { ROUTES } from "../../../app/routes/routes"
import { MAX_QTY } from "../../cart/constants/cart"
import { useCart } from "../../cart/hooks/useCart"
import type { Product } from "../../products/types"
import { LOW_STOCK_THRESHOLD, isSoldOut } from "../../products/utils/productHelpers"
import { useVariantSelection } from "../hooks/useVariantSelection"
import ColorPicker from "./ColorPicker"
import SizePicker from "./SizePicker"

export default function AddToCartPanel({ product }: Readonly<{ product: Product }>) {
  const { t } = useLanguage()
  const { items, addItem } = useCart()
  const { colors, sizes, color, selectedSize, variant, selectColor, selectSize } =
  useVariantSelection(product)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return
    const id = setTimeout(() => setAdded(false), 2500)
    return () => clearTimeout(id)
  }, [added])

  const inCart = items.find((item) => item.variantId === variant?.id)?.quantity ?? 0
  const maxQty = variant ? Math.min(MAX_QTY, variant.stock) : 1
  const remaining = Math.max(0, maxQty - inCart)
  const qty = Math.min(quantity, Math.max(1, remaining))

  const soldOut = isSoldOut(product) || sizes.every((option) => option.stock === 0)

  let label = t("product.addToCart")
  let disabled = false
  if (soldOut) {
    label = t("products.soldOut")
    disabled = true
  } else if (!variant) {
    label = t("product.selectSize")
    disabled = true
  } else if (remaining < 1) {
    label = t("product.maxInCart")
    disabled = true
  } else if (added) {
    label = t("product.added")
  }

  function handleAdd() {
    if (!variant || remaining < 1) return
    addItem({ product, variant, quantity: qty })
    setQuantity(1)
    setAdded(true)
  }

  const showLowStock = variant && variant.stock > 0 && variant.stock <= LOW_STOCK_THRESHOLD

  return (
    <div className="flex flex-col gap-4">
    <ColorPicker colors={colors} selected={color} onSelect={selectColor} />
      <SizePicker sizes={sizes} selected={selectedSize} onSelect={selectSize} />

      {showLowStock && (
        <p className="text-body-sm font-medium text-primary">
          {t("product.lowStock").replace("{{count}}", String(variant.stock))}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <QuantityStepper
          value={qty}
          max={Math.max(1, remaining)}
          onChange={setQuantity}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={handleAdd}
          className={`${BTN_PRIMARY} flex-1 gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary`}
        >
          {added && !disabled ? <Check size={16} /> : <ShoppingBag size={16} />}
          {label}
        </button>
      </div>

      {inCart > 0 && (
        <p className="flex flex-wrap items-center gap-x-3 text-body-sm text-muted">
          {t("product.inCart").replace("{{count}}", String(inCart))}
          <Link
            to={ROUTES.cart}
            className="font-label text-label uppercase tracking-[0.12em] text-ink underline-offset-4 hover:text-primary hover:underline"
          >
            {t("product.viewCart")}
          </Link>
        </p>
      )}

      <p className="flex items-center gap-2 border-t border-line pt-3 text-body-sm text-muted">
        <Banknote size={16} />
        {t("cart.summary.cod")}
      </p>
    </div>
  )
}