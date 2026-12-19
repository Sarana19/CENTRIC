import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import { isUuid } from "../../../core/utils/uuid"
import type { PackAvailability } from "../types"

interface AvailabilityRow {
  id: string
  price: number | string
  pieces: number
  products: { stock_units: number } | { stock_units: number }[]
}
export async function getPackAvailability(
  packIds: readonly string[]
): Promise<Record<string, PackAvailability>> {
  const ids = packIds.filter(isUuid)
  if (ids.length === 0) return {}

  const rows = unwrap(
    await supabase
      .from("product_packs")
      .select("id, price, pieces, products!inner(is_active, stock_units)")
      .in("id", ids)
      .eq("products.is_active", true)
  )

  return (rows as unknown as AvailabilityRow[]).reduce<Record<string, PackAvailability>>(
    (acc, row) => {
      const product = Array.isArray(row.products) ? row.products[0] : row.products
      if (!product) return acc
      acc[row.id] = {
        price: Number(row.price),
        pieces: row.pieces,
        stockUnits: product.stock_units,
      }
      return acc
    },
    {}
  )
}