import { CART_STORAGE_KEY } from "../constants/cart";
import type { CartItem } from "../types";
import { isUuid } from "../../../core/utils/uuid";
function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    isUuid(v.packId) &&
    typeof v.productId === "string" &&
    typeof v.nameEn === "string" &&
    typeof v.nameAr === "string" &&
    typeof v.image === "string" &&
    typeof v.category === "string" &&
    typeof v.pieces === "number" &&
    typeof v.price === "number" &&
    typeof v.quantity === "number" &&
    v.quantity >= 1 &&
    typeof v.stockUnits === "number" &&
    v.stockUnits >= 0
  );
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isCartItem) 
  } catch {
    return [] //
  }
}

export function saveCart(items: readonly CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore errors, e.g. if localStorage is full or unavailable
  }
}
