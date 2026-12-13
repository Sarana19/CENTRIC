import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import { isUuid } from "../../../core/utils/uuid"
import type { PackAvailability } from "../types"

export async function getPackAvailability(
  packIds: readonly string[]
): Promise<Record<string, PackAvailability>> {
  const ids = packIds.filter(isUuid)
  if (ids.length === 0) return {}

  const rows = unwrap(
    await supabase
      .from("product_packs")
      .select("id, price, stock, products!inner(is_active)")
      .in("id", ids)
      .eq("products.is_active", true)
  )

  return (rows as unknown as { id: string; price: number | string; stock: number }[]).reduce<
    Record<string, PackAvailability>
  >((acc, row) => {
    acc[row.id] = { price: Number(row.price), stock: row.stock }
    return acc
  }, {})
}