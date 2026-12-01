import { useQuery } from "@tanstack/react-query"
import { getAdminProducts } from "../api/adminProducts.api"

export const useAdminProducts = () =>
  useQuery({
    queryKey: ["admin", "products", "list"],
    queryFn: getAdminProducts,
    refetchOnWindowFocus: true,
  })