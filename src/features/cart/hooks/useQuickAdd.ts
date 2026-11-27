import { useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { ROUTES } from "../../../app/routes/routes"
import type { Product } from "../../products/types"
import { useCart } from "./useCart"

//
export function useQuickAdd() {
  const { addItem } = useCart()
  const navigate = useNavigate()

  return useCallback(
    (product: Product) => {
      const [onlyVariant] = product.variants
      if (product.variants.length === 1 && onlyVariant.stock > 0) {
        addItem({ product, variant: onlyVariant })
        return
      }
      navigate(ROUTES.product(product.id))
    },
    [addItem, navigate]
  )
}