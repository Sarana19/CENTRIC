import type { CategorySlug } from "./constants/categories"

export interface Product {
  readonly id: string
  readonly nameEn: string
  readonly nameAr: string
  readonly price: number
  readonly oldPrice?: number
  readonly image: string
  readonly category: CategorySlug
  readonly createdAt: string
}