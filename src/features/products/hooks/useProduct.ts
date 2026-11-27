import { useQuery } from "@tanstack/react-query"
import { getProduct } from "../api/products.api"

export const useProduct = (id: string | undefined) =>
  useQuery({
    queryKey: ["products", "detail", id],
    queryFn: () => getProduct(id ?? ""),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  })