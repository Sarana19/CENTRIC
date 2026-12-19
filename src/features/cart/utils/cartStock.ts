import { BASE_PACK_PIECES } from "../../products/constants/stock"
import type { CartItem } from "../types"

export const unitsPerPack = (pieces: number) => pieces / BASE_PACK_PIECES
export function reservedUnits(
  items: readonly CartItem[],
  productId: string,
  exceptPackId?: string
): number {
  return items.reduce(
    (sum, item) =>
      item.productId === productId && item.packId !== exceptPackId
        ? sum + item.quantity * unitsPerPack(item.pieces)
        : sum,
    0
  )
}

export function getMaxQuantity(items: readonly CartItem[], item: CartItem): number {
  const free = item.stockUnits - reservedUnits(items, item.productId, item.packId)
  return Math.max(0, Math.floor(free / unitsPerPack(item.pieces)))
}