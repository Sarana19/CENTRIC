import { useCallback } from "react"
import type { Product } from "../../products/types"
import { getDefaultPack, isPackAvailable } from "../../products/utils/productHelpers"
import { useCart } from "./useCart"

export function useQuickAdd() {
  const { addItem } = useCart()

  return useCallback(
    (product: Product) => {
      const pack = getDefaultPack(product)
      if (isPackAvailable(product.stockUnits, pack)) addItem({ product, pack })
    },
    [addItem]
  )
}