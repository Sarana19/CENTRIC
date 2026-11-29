import { useState } from "react"
import type { Product } from "../../products/types"
import { getBestValuePackId, getDefaultPack } from "../../products/utils/productHelpers"

export function usePackSelection(product: Product) {
  const [selectedId, setSelectedId] = useState(() => getDefaultPack(product).id)

  const pack = product.packs.find((item) => item.id === selectedId) ?? getDefaultPack(product)

  return { pack, bestValueId: getBestValuePackId(product), selectPack: setSelectedId }
}

export type PackSelection = ReturnType<typeof usePackSelection>