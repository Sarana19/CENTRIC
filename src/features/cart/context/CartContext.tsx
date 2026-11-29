import { createContext } from "react"
import type { CartItem } from "../types"
import type { PackOption, Product,  } from "../../products/types"

export interface AddToCartInput {
  product: Product
  pack: PackOption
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