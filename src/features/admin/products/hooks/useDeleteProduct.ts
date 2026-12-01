import { useMutation, useQueryClient } from "@tanstack/react-query"
import { deleteProduct } from "../api/adminProducts.api"

export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] })
      await queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}