import { useQuery } from "@tanstack/react-query"
import { productsQueryOptions } from "./useProducts"

export const useLatestProducts = (limit = 4) =>
  useQuery({
    ...productsQueryOptions,
    select: (products) =>
      [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit),
  })