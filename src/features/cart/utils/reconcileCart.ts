import type { CartChange, CartItem, PackAvailability, Reconciliation } from "../types"
import { unitsPerPack } from "./cartStock"
export function reconcileCart(
  items: readonly CartItem[],
  current: Readonly<Record<string, PackAvailability>>
): Reconciliation {
  const changes: CartChange[] = []
  const next: CartItem[] = []
  const remainingUnits = new Map<string, number>() // لكل منتج: الوحدات اللي لسه متاحة بعد السطور اللي قبل كده
  let changed = false

  for (const item of items) {
    const info = current[item.packId]
    const base = {
      packId: item.packId,
      nameEn: item.nameEn,
      nameAr: item.nameAr,
      pieces: item.pieces,
    }

    if (!info) {
      changes.push({ type: "removed", ...base })
      changed = true
      continue
    }

    let updated = item

    if (info.price !== item.price) {
      changes.push({ type: "price", ...base, from: item.price, to: info.price })
      updated = { ...updated, price: info.price }
    }
    if (info.pieces !== updated.pieces) updated = { ...updated, pieces: info.pieces }
    if (info.stockUnits !== updated.stockUnits) updated = { ...updated, stockUnits: info.stockUnits }

    const units = unitsPerPack(updated.pieces)
    const remaining = remainingUnits.get(item.productId) ?? info.stockUnits
    const maxQty = Math.floor(remaining / units)
    if (maxQty < 1) {
      changes.push({ type: "removed", ...base })
      changed = true
      continue
    }

    if (updated.quantity > maxQty) {
      changes.push({ type: "quantity", ...base, from: updated.quantity, to: maxQty })
      updated = { ...updated, quantity: maxQty }
    }

    remainingUnits.set(item.productId, remaining - updated.quantity * units)

    if (updated !== item) changed = true
    next.push(updated)
  }

  return { items: next, changes, changed }
}