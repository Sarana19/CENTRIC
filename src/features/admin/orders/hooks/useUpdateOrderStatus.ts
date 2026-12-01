import { useMutation, useQueryClient } from "@tanstack/react-query"
import { updateOrderStatus } from "../api/orders.api"
import type { OrderStatus } from "../constants/orders"

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderNumber, status }: { orderNumber: string; status: OrderStatus }) =>
      updateOrderStatus(orderNumber, status),
    
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin"] }),
  })
}