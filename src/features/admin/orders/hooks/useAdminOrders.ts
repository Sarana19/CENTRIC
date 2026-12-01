import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { getOrders } from "../api/orders.api"
import type { OrdersQuery } from "../types"

export const useAdminOrders = (query: OrdersQuery) =>
  useQuery({
    queryKey: ["admin", "orders", "list", query],
    queryFn: () => getOrders(query),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  })