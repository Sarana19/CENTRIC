import { useCallback, useSyncExternalStore } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getDiscountCode } from "../api/discounts.api"
import { readCode, subscribeCode, writeCode } from "../utils/discountStorage"

const QUERY_KEY = "discount-code"

export type ApplyResult = "applied" | "invalid" | "empty" | "error"

export const normalizeCode = (raw: string) => raw.trim().toUpperCase()


export function useDiscount() {
  const queryClient = useQueryClient()
  const code = useSyncExternalStore(subscribeCode, readCode, () => null)

  const query = useQuery({
    queryKey: [QUERY_KEY, code],
    queryFn: () => getDiscountCode(code as string),
    enabled: code !== null,
    staleTime: 10_000,
    refetchOnWindowFocus: true, 
  })

  const apply = useCallback(
    async (raw: string): Promise<ApplyResult> => {
      const next = normalizeCode(raw)
      if (next === "") return "empty"

      try {
        const ladder = await queryClient.fetchQuery({
          queryKey: [QUERY_KEY, next],
          queryFn: () => getDiscountCode(next),
          staleTime: 0,
        })
        if (ladder.status === "invalid") return "invalid"

        writeCode(next)
        return "applied"
      } catch {
        return "error"
      }
    },
    [queryClient]
  )

  const remove = useCallback(() => writeCode(null), [])

  
  const refetch = useCallback(
    () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
    [queryClient]
  )

  return {
    code,
    ladder: query.data,
    isLoading: code !== null && query.isLoading,
    isError: code !== null && query.isError,
    apply,
    remove,
    refetch,
  }
}