import type { Product } from "../types"
import { MOCK_PRODUCTS } from "../data/products"

// TODO: Replace this with a real API call when we have a backend
export const getProducts = (): Promise<Product[]> => Promise.resolve(MOCK_PRODUCTS)