import { getBannerUrl } from "../../../core/supabase/imageUrl"
import type { Banner } from "../types"

export interface BannerRow {
  id: string
  image_path: string
  alt_en: string
  alt_ar: string
  link: string | null
  starts_at: string | null
  ends_at: string | null
}

export const mapBanner = (row: BannerRow): Banner => ({
  id: row.id,
  imagePath: row.image_path,
  imageUrl: getBannerUrl(row.image_path),
  altEn: row.alt_en,
  altAr: row.alt_ar,
  link: row.link ?? undefined,
  startsAt: row.starts_at ?? undefined,
  endsAt: row.ends_at ?? undefined,
})