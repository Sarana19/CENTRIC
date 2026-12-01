import { useQuery } from "@tanstack/react-query"
import { getOrder } from "../api/orders.api"

export const useAdminOrder = (orderNumber: string | undefined) =>
  useQuery({
    queryKey: ["admin", "orders", "detail", orderNumber],
    queryFn: () => getOrder(orderNumber ?? ""),
    enabled: Boolean(orderNumber),
  })