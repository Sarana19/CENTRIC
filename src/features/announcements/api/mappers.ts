import type { Announcement } from "../types"

export interface AnnouncementRow {
  id: string
  text_en: string
  text_ar: string
  starts_at: string | null
  ends_at: string | null
}

export const mapAnnouncement = (row: AnnouncementRow): Announcement => ({
  id: row.id,
  textEn: row.text_en,
  textAr: row.text_ar,
  startsAt: row.starts_at ?? undefined,
  endsAt: row.ends_at ?? undefined,
})