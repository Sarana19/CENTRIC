import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import type { Banner } from "../types"
import { mapBanner, type BannerRow } from "./mappers"

export async function getActiveBanners(): Promise<Banner[]> {
  const now = new Date().toISOString()

  const rows = unwrap(
    await supabase
      .from("hero_slides")
      .select("*")
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(8)
  )

  return (rows as unknown as BannerRow[]).map(mapBanner)
}