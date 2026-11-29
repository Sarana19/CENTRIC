import { useCallback } from "react"
import type { Product } from "../../products/types"
import { getDefaultPack } from "../../products/utils/productHelpers"
import { useCart } from "./useCart"

export function useQuickAdd() {
  const { addItem } = useCart()

  return useCallback(
    (product: Product) => {
      const pack = getDefaultPack(product)
      if (pack.stock > 0) addItem({ product, pack })
    },
    [addItem]
  )
}