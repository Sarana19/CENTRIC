import { BREAKPOINTS } from "../constants/breakpoints"
import { useMediaQuery } from "./useMediaQuery"

export function useBreakpoint() {
  const isMd = useMediaQuery(`(min-width: ${BREAKPOINTS.md}px)`)
  const isLg = useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`)

  return {
    isMobile: !isMd,
    isTablet: isMd && !isLg,
    isDesktop: isLg,
  }
}