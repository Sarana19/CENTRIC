import { createContext } from "react"
import type { CartChange, CartItem, Reconciliation } from "../types"
import type { PackOption, Product,  } from "../../products/types"

export interface AddToCartInput {
  product: Product
  pack: PackOption
  quantity?: number
}

export interface CartContextValue {
  items: readonly CartItem[]
  changes: readonly CartChange[]
  count: number
  subtotal: number
  addItem: (input: AddToCartInput) => void
  updateQuantity: (packId: string, quantity: number) => void
  removeItem: (packId: string) => void
  clear: () => void
  applyReconciliation: (result: Reconciliation) => void
  dismissChanges: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)