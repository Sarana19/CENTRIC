import { useQuery } from "@tanstack/react-query"
import { getCategoryCounts } from "../api/products.api"

export const useCategoryCounts = () =>
  useQuery({
    queryKey: ["products", "category-counts"],
    queryFn: getCategoryCounts,
    staleTime: 5 * 60 * 1000,
  })