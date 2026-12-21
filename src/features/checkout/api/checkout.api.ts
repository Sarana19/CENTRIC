import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import type { Json } from "../../../core/types/database.types"
import type { PlaceOrderRequest, PlaceOrderResult } from "../types"

export async function placeOrder(request: PlaceOrderRequest): Promise<PlaceOrderResult> {
  const data = unwrap(
    await supabase.rpc("place_order", {
      p_customer: request.customer as unknown as Json,
      p_items: request.items as unknown as Json,
      p_idempotency_key: request.idempotencyKey,
      p_expected_total: request.expectedTotal,
      p_code: request.discountCode,
    })
  )

  const result = data as unknown as { order_number: string; total: number }
  return { orderNumber: result.order_number, total: Number(result.total) }
}