import { useMutation, useQueryClient } from "@tanstack/react-query"
import { saveProduct } from "../api/adminProducts.api"

export function useSaveProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveProduct,
    
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] })
      await queryClient.invalidateQueries({ queryKey: ["products"] })
    },
  })
}