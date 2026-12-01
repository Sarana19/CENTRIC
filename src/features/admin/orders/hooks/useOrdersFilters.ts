import { useCallback } from "react"
import { useSearchParams } from "react-router-dom"
import { GOVERNORATES, type GovernorateKey } from "../../../../core/constants/governorates"
import { ORDER_STATUSES, type OrderStatus } from "../constants/orders"

export function useOrdersFilters() {
  const [params, setParams] = useSearchParams()

  const statusParam = params.get("status")
  const governorateParam = params.get("governorate")
  const pageParam = Number(params.get("page"))

  const status: OrderStatus | "all" = ORDER_STATUSES.find((s) => s === statusParam) ?? "all"
  const governorate: GovernorateKey | "all" =
    GOVERNORATES.find((g) => g.key === governorateParam)?.key ?? "all"
  const search = params.get("q") ?? ""
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const update = useCallback(
    (key: string, value: string | null) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value) next.set(key, value)
          else next.delete(key)
          if (key !== "page") next.delete("page")
          return next
        },
        { replace: true }
      )
    },
    [setParams]
  )

  const setSearch = useCallback((value: string) => update("q", value), [update])
  const setPage = useCallback(
    (value: number) => update("page", value > 1 ? String(value) : null),
    [update]
  )

  return {
    status,
    governorate,
    search,
    page,
    setStatus: (value: OrderStatus | "all") => update("status", value === "all" ? null : value),
    setGovernorate: (value: GovernorateKey | "all") =>
      update("governorate", value === "all" ? null : value),
    setSearch,
    setPage,
    reset: () => setParams({}, { replace: true }),
  }
}