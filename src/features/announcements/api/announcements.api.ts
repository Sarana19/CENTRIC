import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import type { Announcement } from "../types"
import { mapAnnouncement, type AnnouncementRow } from "./mappers"

export async function getActiveAnnouncements(): Promise<Announcement[]> {
  const now = new Date().toISOString()

  const rows = unwrap(
    await supabase
      .from("announcements")
      .select("*")
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gte.${now}`)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
  )

  return (rows as unknown as AnnouncementRow[]).map(mapAnnouncement)
}