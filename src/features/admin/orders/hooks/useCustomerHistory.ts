import { useQuery } from "@tanstack/react-query"
import { getCustomerHistory } from "../api/orders.api"

export const useCustomerHistory = (phone: string, orderNumber: string) =>
  useQuery({
    queryKey: ["admin", "orders", "history", phone, orderNumber],
    queryFn: () => getCustomerHistory(phone, orderNumber),
  })