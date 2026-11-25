import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getProducts } from "../api/products.api"
import type { ProductsQuery } from "../types"

export const useProductsPage = (query: ProductsQuery) =>
  useQuery({
    queryKey: ["products", "list", query],
    queryFn: () => getProducts(query),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })