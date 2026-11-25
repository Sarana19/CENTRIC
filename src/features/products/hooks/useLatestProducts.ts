import { useQuery } from "@tanstack/react-query"
import { getLatestProducts } from "../api/products.api"

export const useLatestProducts = (limit = 4) =>
  useQuery({
    queryKey: ["products", "latest", limit],
    queryFn: () => getLatestProducts(limit),
    staleTime: 5 * 60 * 1000,
  })