import { useQuery } from "@tanstack/react-query"
import { getProducts } from "../api/products.api"

export const productsQueryOptions = {
  queryKey: ["products"],
  queryFn: getProducts,
  staleTime: 5 * 60 * 1000,
}

export const useProducts = () => useQuery(productsQueryOptions)