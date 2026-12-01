import { AppError } from "../../../core/errors/AppError"
import { fakeNetwork } from "../../../core/utils/fakeNetwork"
import type { CategorySlug } from "../constants/categories"
import { MOCK_PRODUCTS } from "../data/products"
import type { Product, ProductsPage, ProductsQuery } from "../types"
import { isProductActive } from "../utils/productHelpers"
import { countMockByCategory, queryMockProducts } from "../utils/queryMockProducts"

const activeProducts = () => MOCK_PRODUCTS.filter(isProductActive)

export const getProducts = (query: ProductsQuery): Promise<ProductsPage> =>
  fakeNetwork(queryMockProducts(activeProducts(), query))

export const getLatestProducts = (limit: number): Promise<Product[]> =>
  fakeNetwork(
    [...activeProducts()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
  )

export const getCategoryCounts = (): Promise<Record<string, number>> =>
  fakeNetwork(countMockByCategory(activeProducts()))

export const getProduct = async (id: string): Promise<Product> => {
  const product = activeProducts().find((item) => item.id === id)
  if (!product) throw new AppError("notFound")
  return fakeNetwork(product)
}

export const getRelatedProducts = (
  productId: string,
  category: CategorySlug,
  limit: number
): Promise<Product[]> => {
  const others = activeProducts().filter((item) => item.id !== productId)
  const same = others.filter((item) => item.category === category)
  const rest = others.filter((item) => item.category !== category)
  return fakeNetwork([...same, ...rest].slice(0, limit))
}