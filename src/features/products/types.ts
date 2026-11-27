import type { CategorySlug } from "./constants/categories"
import type { SortOption } from "./constants/sortOptions"

import type { ColorKey } from "./constants/colors"

export interface ProductVariant {
  readonly id: string
  readonly size: string
  readonly color: ColorKey
  readonly stock: number
}

export interface Product {
  readonly id: string
  readonly nameEn: string
  readonly nameAr: string
  readonly descriptionEn: string
  readonly descriptionAr: string
  readonly price: number
  readonly oldPrice?: number
  readonly image: string
  readonly extraImages?: readonly string[]
  readonly category: CategorySlug
  readonly createdAt: string
  readonly variants: readonly ProductVariant[]
}

export interface ProductsQuery {
  readonly category: CategorySlug | null
  readonly query: string
  readonly sort: SortOption
  readonly page: number
  readonly pageSize: number
}

export interface ProductsPage {
  readonly items: Product[]
  readonly total: number
}