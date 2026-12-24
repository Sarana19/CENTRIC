import { supabase } from "../../../../core/supabase/client"
import { assertOk, unwrap } from "../../../../core/supabase/unwrap"
import type { Json } from "../../../../core/types/database.types"
import type { DiscountKind } from "../../../discounts/types"
import type { AdminDiscountCode, SaveDiscountCodeInput } from "../types"

interface CodeRow {
  id: string
  code: string
  isActive: boolean
  startsAt: string | null
  endsAt: string | null
  createdAt: string
  uses: number
  discountTotal: number | string
  steps: { step: number; kind: DiscountKind; value: number | string; orderNumber: string | null }[]
}

const mapCode = (row: CodeRow): AdminDiscountCode => ({
  id: row.id,
  code: row.code,
  isActive: row.isActive,
  startsAt: row.startsAt ?? undefined,
  endsAt: row.endsAt ?? undefined,
  createdAt: row.createdAt,
  uses: row.uses,
  discountTotal: Number(row.discountTotal),
  steps: row.steps.map((item) => ({
    step: item.step,
    kind: item.kind,
    value: Number(item.value),
    orderNumber: item.orderNumber,
  })),
})

export async function getAdminDiscountCodes(): Promise<AdminDiscountCode[]> {
  const rows = unwrap(await supabase.rpc("admin_list_discount_codes")) as unknown as CodeRow[]
  return rows.map(mapCode)
}


export async function saveDiscountCode(input: SaveDiscountCodeInput): Promise<string> {
  const payload = {
    id: input.id,
    code: input.code,
    isActive: input.isActive,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    steps: input.steps,
  } as unknown as Json

  return unwrap(await supabase.rpc("admin_save_discount_code", { p_code: payload })) as string
}

export async function deleteDiscountCode(id: string): Promise<void> {
  assertOk(await supabase.rpc("admin_delete_discount_code", { p_id: id }))
}