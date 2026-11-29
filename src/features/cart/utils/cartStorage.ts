import { isColorKey } from "../../products/constants/colors"
import { CART_STORAGE_KEY, MAX_QTY } from "../constants/cart"
import type { CartItem } from "../types"

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.variantId === "string" &&
    typeof v.productId === "string" &&
    typeof v.nameEn === "string" &&
    typeof v.nameAr === "string" &&
    typeof v.image === "string" &&
    typeof v.category === "string" &&
    typeof v.price === "number" &&
    typeof v.size === "string" &&
    typeof v.color === "string" &&
isColorKey(v.color) &&
    typeof v.quantity === "number" &&
    v.quantity >= 1 &&
    typeof v.maxQty === "number" &&
    v.maxQty >= 1
  )
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(isCartItem)
      .map((item) => ({ ...item, quantity: Math.min(item.quantity, item.maxQty, MAX_QTY) }))
  } catch {
    return [] 
  }
}

export function saveCart(items: readonly CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore errors, e.g. if localStorage is full or unavailable
  }
}