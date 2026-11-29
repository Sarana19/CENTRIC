import type { CategorySlug } from "../products/constants/categories"
import type { ColorKey } from "../products/constants/colors"

export interface CartItem {
  readonly variantId: string
  readonly productId: string
  readonly nameEn: string
  readonly nameAr: string
  readonly image: string
  readonly category: CategorySlug
  readonly price: number
  readonly size: string
  readonly color: ColorKey
  readonly quantity: number
  readonly maxQty: number
}