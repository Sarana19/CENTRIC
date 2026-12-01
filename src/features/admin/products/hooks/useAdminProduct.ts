import { useQuery } from "@tanstack/react-query"
import { getAdminProduct } from "../api/adminProducts.api"

export const useAdminProduct = (id: string | undefined) =>
  useQuery({
    queryKey: ["admin", "products", "detail", id],
    queryFn: () => getAdminProduct(id ?? ""),
    enabled: Boolean(id),
    gcTime: 0,
  })