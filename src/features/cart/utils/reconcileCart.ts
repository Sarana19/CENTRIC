import { MAX_QTY } from "../constants/cart"
import type { CartChange, CartItem, PackAvailability, Reconciliation } from "../types"


export function reconcileCart(
  items: readonly CartItem[],
  current: Readonly<Record<string, PackAvailability>>
): Reconciliation {
  const changes: CartChange[] = []
  const next: CartItem[] = []
  let changed = false

  for (const item of items) {
    const info = current[item.packId]
    const base = {
      packId: item.packId,
      nameEn: item.nameEn,
      nameAr: item.nameAr,
      pieces: item.pieces,
    }

  
    if (!info || info.stock < 1) {
      changes.push({ type: "removed", ...base })
      changed = true
      continue
    }

    let updated = item

    if (info.price !== item.price) {
      changes.push({ type: "price", ...base, from: item.price, to: info.price })
      updated = { ...updated, price: info.price }
    }

    const maxQty = Math.min(MAX_QTY, info.stock)
    if (maxQty !== updated.maxQty) updated = { ...updated, maxQty } 

    if (updated.quantity > maxQty) {
      changes.push({ type: "quantity", ...base, from: updated.quantity, to: maxQty })
      updated = { ...updated, quantity: maxQty }
    }

    if (updated !== item) changed = true
    next.push(updated)
  }

  return { items: next, changes, changed }
}