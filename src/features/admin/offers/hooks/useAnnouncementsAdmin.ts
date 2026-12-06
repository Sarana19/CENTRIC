import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteAnnouncement, listAnnouncements, saveAnnouncement } from "../api/offers.api"

export const useAdminAnnouncements = () =>
  useQuery({
    queryKey: ["admin", "offers", "announcements"],
    queryFn: listAnnouncements,
    refetchOnWindowFocus: true,
  })

function useInvalidate() {
  const queryClient = useQueryClient()
  return async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin", "offers"] })
    await queryClient.invalidateQueries({ queryKey: ["announcements"] })
  }
}

export function useSaveAnnouncement() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: saveAnnouncement, onSuccess: invalidate })
}

export function useDeleteAnnouncement() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: deleteAnnouncement, onSuccess: invalidate })
}