import { useQuery } from "@tanstack/react-query"
import { getActiveBanners } from "../api/banners.api"

export const useHeroSlides = () =>
  useQuery({
    queryKey: ["banners"],
    queryFn: getActiveBanners,
    staleTime: 10 * 60 * 1000,
  })