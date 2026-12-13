import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { getPackAvailability } from "../api/cart.api"
import { reconcileCart } from "../utils/reconcileCart"
import { useCart } from "./useCart"

export function useCartSync() {
  const { items, applyReconciliation } = useCart()
  const packIds = items.map((item) => item.packId)
  const key = [...packIds].sort().join(",")

  const query = useQuery({
    queryKey: ["cart-availability", key],
    queryFn: () => getPackAvailability(packIds),
    enabled: packIds.length > 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    if (!query.data) return

    const result = reconcileCart(items, query.data)
    if (result.changed || result.changes.length > 0) applyReconciliation(result)
  }, [query.data, items, applyReconciliation])

  return query.isFetching
}