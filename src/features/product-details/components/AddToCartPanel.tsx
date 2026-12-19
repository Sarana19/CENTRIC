import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Banknote, Check, ShoppingBag, Truck } from "lucide-react"
import QuantityStepper from "../../../core/components/QuantityStepper"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { useShippingText } from "../../../core/hooks/useShippingText"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { ROUTES } from "../../../app/routes/routes"
import { useCart } from "../../cart/hooks/useCart"
import { reservedUnits } from "../../cart/utils/cartStock"
import type { Product } from "../../products/types"
import { getMaxPacks, LOW_STOCK_THRESHOLD } from "../../products/utils/productHelpers"
import type { PackSelection } from "../hooks/usePackSelection"
import PackPicker from "./PackPicker"

interface AddToCartPanelProps {
  readonly product: Product
  readonly selection: PackSelection
}

export default function AddToCartPanel({ product, selection }: AddToCartPanelProps) {
  const { t } = useLanguage()
  const shipping = useShippingText()
  const { items, addItem } = useCart()
  const { pack, bestValueId, selectPack } = selection
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return
    const id = setTimeout(() => setAdded(false), 2500)
    return () => clearTimeout(id)
  }, [added])

  const inCart = items.find((item) => item.packId === pack.id)?.quantity ?? 0
  const inStock = getMaxPacks(product.stockUnits, pack)
    const allowed = getMaxPacks(
    product.stockUnits - reservedUnits(items, product.id, pack.id),
    pack
  )
  const remaining = Math.max(0, allowed - inCart)
  const qty = Math.min(quantity, Math.max(1, remaining))

  let label = t("product.addToCart")
  let disabled = false
  if (inStock < 1) {
    label = t("products.soldOut")
    disabled = true
  } else if (remaining < 1) {
    label = t("product.maxInCart")
    disabled = true
  } else if (added) {
    label = t("product.added")
  }

  function handleAdd() {
    if (remaining < 1) return
    addItem({ product, pack, quantity: qty })
    setQuantity(1)
    setAdded(true)
  }

  const lowStock = inStock > 0 && inStock <= LOW_STOCK_THRESHOLD

  return (
    <div className="flex flex-col gap-4">
      <PackPicker
        packs={product.packs}
        stockUnits={product.stockUnits}
        selectedId={pack.id}
        bestValueId={bestValueId}
        onSelect={selectPack}
      />

      {inStock > 0 && (
        <p className={`text-body-sm ${lowStock ? "font-medium text-primary" : "text-muted"}`}>
          {t(lowStock ? "product.lowStock" : "product.available").replace(
            "{{count}}",
            String(inStock)
          )}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <QuantityStepper value={qty} max={Math.max(1, remaining)} onChange={setQuantity} />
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

      <ul className="flex flex-col gap-2 border-t border-line pt-3 text-body-sm text-muted">
        <li className="flex items-start gap-2">
          <Truck size={16} className="mt-0.5 shrink-0" />
          <span>
            <span className="font-medium text-ink">{shipping.cheapest}</span>
            <br />
            {shipping.flat} · {shipping.areas}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Banknote size={16} className="shrink-0" />
          {t("cart.summary.cod")}
        </li>
      </ul>
    </div>
  )
}