import { createContext } from "react"
import type { CartItem } from "../types"
import type { Product, ProductVariant } from "../../products/types"

export interface AddToCartInput {
  product: Product
  variant: ProductVariant
  quantity?: number
}

export interface CartContextValue {
  items: readonly CartItem[]
  count: number
  subtotal: number
  addItem: (input: AddToCartInput) => void
  updateQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)