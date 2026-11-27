import type { CategorySlug } from "../products/constants/categories"

export interface CartItem {
  readonly variantId: string
  readonly productId: string
  readonly nameEn: string
  readonly nameAr: string
  readonly image: string
  readonly category: CategorySlug
  readonly price: number
  readonly size: string
  readonly colorEn: string
  readonly colorAr: string
  readonly quantity: number
  readonly maxQty: number
}