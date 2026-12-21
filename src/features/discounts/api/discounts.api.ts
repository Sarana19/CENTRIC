import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import type { DiscountKind, DiscountLadder } from "../types"

interface LadderRow {
  status: DiscountLadder["status"]
  code?: string
  currentStep?: number | null
  steps?: { step: number; kind: DiscountKind; value: number | string; used: boolean }[]
}


export async function getDiscountCode(code: string): Promise<DiscountLadder> {
  const data = unwrap(await supabase.rpc("get_discount_code", { p_code: code })) as unknown as LadderRow

  return {
    status: data.status,
    code: data.code ?? "",
    currentStep: data.currentStep ?? null,
    steps: (data.steps ?? []).map((item) => ({
      step: item.step,
      kind: item.kind,
      value: Number(item.value),
      used: item.used,
    })),
  }
}