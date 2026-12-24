import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteDiscountCode, getAdminDiscountCodes, saveDiscountCode } from "../api/discountCodes.api"

const KEY = ["admin", "discount-codes"] as const

export const useAdminDiscountCodes = () =>
  useQuery({ queryKey: KEY, queryFn: getAdminDiscountCodes })


function useRefreshDiscounts() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: KEY })
    void queryClient.invalidateQueries({ queryKey: ["discount-code"] })
  }
}

export function useSaveDiscountCode() {
  const refresh = useRefreshDiscounts()
  return useMutation({ mutationFn: saveDiscountCode, onSuccess: refresh })
}

export function useDeleteDiscountCode() {
  const refresh = useRefreshDiscounts()
  return useMutation({ mutationFn: deleteDiscountCode, onSuccess: refresh })
}