import { useQuery } from "@tanstack/react-query"
import { getActiveAnnouncements } from "../api/announcements.api"

export const useAnnouncements = () =>
  useQuery({
    queryKey: ["announcements"],
    queryFn: getActiveAnnouncements,
    staleTime: 10 * 60 * 1000,
  })