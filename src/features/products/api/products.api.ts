import { MOCK_PRODUCTS } from "../data/products"
import { countMockByCategory, queryMockProducts } from "../utils/queryMockProducts"
import type { Product, ProductsPage, ProductsQuery } from "../types"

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