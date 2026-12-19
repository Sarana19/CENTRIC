import type { CategorySlug } from "../products/constants/categories"

export interface CartItem {
  readonly packId: string
  readonly productId: string
  readonly nameEn: string
  readonly nameAr: string
  readonly image: string
  readonly category: CategorySlug
  readonly pieces: number
  readonly price: number 
  readonly quantity: number 
readonly stockUnits: number
}

export interface PackAvailability {
  readonly price: number
  readonly pieces: number
  readonly stockUnits: number 
}

interface CartChangeBase {
  readonly packId: string
  readonly nameEn: string
  readonly nameAr: string
  readonly pieces: number
}

export type CartChange =
  | (CartChangeBase & { readonly type: "price"; readonly from: number; readonly to: number })
  | (CartChangeBase & { readonly type: "removed" })
  | (CartChangeBase & { readonly type: "quantity"; readonly from: number; readonly to: number })

export interface Reconciliation {
  readonly items: CartItem[]
  readonly changes: CartChange[] 
  readonly changed: boolean 
}