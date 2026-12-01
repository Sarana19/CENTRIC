import { useQuery } from "@tanstack/react-query"
import { getOrderStatusCounts } from "../api/orders.api"

export const useOrderStatusCounts = () =>
  useQuery({
    queryKey: ["admin", "orders", "counts"],
    queryFn: getOrderStatusCounts,
    refetchOnWindowFocus: true,
  })