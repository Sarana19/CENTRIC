import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteBanner, listBanners, saveBanner } from "../api/offers.api"

export const useAdminBanners = () =>
  useQuery({
    queryKey: ["admin", "offers", "banners"],
    queryFn: listBanners,
    refetchOnWindowFocus: true,
  })

function useInvalidate() {
  const queryClient = useQueryClient()
  return async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", "offers"] })
    await queryClient.invalidateQueries({ queryKey: ["banners"] })
  }
}

export function useSaveBanner() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: saveBanner, onSuccess: invalidate })
}

export function useDeleteBanner() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: deleteBanner, onSuccess: invalidate })
}