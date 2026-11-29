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
  readonly maxQty: number
}