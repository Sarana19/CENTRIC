import { useQuery } from "@tanstack/react-query"
import { getDashboardStats } from "../api/dashboard.api"

export const useDashboardStats = () =>
  useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: getDashboardStats,
    refetchOnWindowFocus: true,
    staleTime: 60 * 1000,
  })