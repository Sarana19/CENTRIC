import type { CategorySlug } from "./constants/categories"
import type { SortOption } from "./constants/sortOptions"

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