import { MOCK_PRODUCTS } from "../data/products"
import { countMockByCategory, queryMockProducts } from "../utils/queryMockProducts"
import type { Product, ProductsPage, ProductsQuery } from "../types"
import { AppError } from "../../../core/errors/AppError"
import type { CategorySlug } from "../constants/categories"

// Note: The functions below are just mocks for the purpose of this demo. In a real app, you would replace them with actual API calls to your backend (e.g., using Supabase or any other backend service).
// The fakeNetwork function simulates a network request by returning a promise that resolves after a short delay. In a real app, you would replace this with actual API calls to your backend service.
const fakeNetwork = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), 250))

export const getProducts = (query: ProductsQuery): Promise<ProductsPage> =>
  fakeNetwork(queryMockProducts(MOCK_PRODUCTS, query))

export const getLatestProducts = (limit: number): Promise<Product[]> =>
  fakeNetwork(
    [...MOCK_PRODUCTS].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit)
  )

export const getCategoryCounts = (): Promise<Record<string, number>> =>
  fakeNetwork(countMockByCategory(MOCK_PRODUCTS))
export const getProduct = async (id: string): Promise<Product> => {
  const product = MOCK_PRODUCTS.find((item) => item.id === id)
  if (!product) throw new AppError("notFound")
  return fakeNetwork(product)
}

// 
export const getRelatedProducts = (
  productId: string,
  category: CategorySlug,
  limit: number
): Promise<Product[]> => {
  const others = MOCK_PRODUCTS.filter((item) => item.id !== productId)
  const same = others.filter((item) => item.category === category)
  const rest = others.filter((item) => item.category !== category)
  return fakeNetwork([...same, ...rest].slice(0, limit))
}