import { AppError } from "../../../../core/errors/AppError"
import { supabase } from "../../../../core/supabase/client"
import { assertOk, unwrap } from "../../../../core/supabase/unwrap"
import { mapAnnouncement, type AnnouncementRow } from "../../../announcements/api/mappers"
import type { Announcement } from "../../../announcements/types"
import { mapBanner, type BannerRow } from "../../../banners/api/mappers"
import type { Banner } from "../../../banners/types"
import type { SaveAnnouncementInput, SaveBannerInput } from "../types"

const BUCKET = "banners"
const CACHE_CONTROL = "31536000"

const isStoragePath = (path: string) =>
  !path.startsWith("/") && !path.startsWith("http") && !path.startsWith("blob:")

export async function listAnnouncements(): Promise<Announcement[]> {
  const rows = unwrap(
    await supabase.from("announcements").select("*").order("created_at", { ascending: false })
  )
  return (rows as unknown as AnnouncementRow[]).map(mapAnnouncement)
}

export async function saveAnnouncement(input: SaveAnnouncementInput): Promise<Announcement> {
  const payload = {
    text_en: input.textEn,
    text_ar: input.textAr,
    starts_at: input.startsAt ?? null,
    ends_at: input.endsAt ?? null,
  }

  const row = input.id
    ? unwrap(await supabase.from("announcements").update(payload).eq("id", input.id).select().single())
    : unwrap(await supabase.from("announcements").insert(payload).select().single())

  return mapAnnouncement(row as unknown as AnnouncementRow)
}

export async function deleteAnnouncement(id: string): Promise<void> {
  assertOk(await supabase.from("announcements").delete().eq("id", id))
}


export async function listBanners(): Promise<Banner[]> {
  const rows = unwrap(
    await supabase.from("hero_slides").select("*").order("created_at", { ascending: false })
  )
  return (rows as unknown as BannerRow[]).map(mapBanner)
}

async function removeBannerFile(path?: string) {
  if (path && isStoragePath(path)) await supabase.storage.from(BUCKET).remove([path])
}

export async function saveBanner(input: SaveBannerInput): Promise<Banner> {

  let newPath: string | undefined
  if (input.imageFull) {
    newPath = `slides/${crypto.randomUUID()}.webp`
    assertOk(
      await supabase.storage.from(BUCKET).upload(newPath, input.imageFull, {
        cacheControl: CACHE_CONTROL,
        contentType: "image/webp",
        upsert: false,
      })
    )
  }

  const imagePath = newPath ?? input.imagePath
  if (!imagePath) throw new AppError("validation")

  const payload = {
    image_path: imagePath,
    alt_en: input.altEn,
    alt_ar: input.altAr,
    link: input.link ?? null,
    starts_at: input.startsAt ?? null,
    ends_at: input.endsAt ?? null,
  }

  try {
    const row = input.id
      ? unwrap(await supabase.from("hero_slides").update(payload).eq("id", input.id).select().single())
      : unwrap(await supabase.from("hero_slides").insert(payload).select().single())

    if (newPath) await removeBannerFile(input.imagePath)
    return mapBanner(row as unknown as BannerRow)
  } catch (error) {
    await removeBannerFile(newPath)
    throw error
  }
}

export async function deleteBanner(banner: Banner): Promise<void> {
  assertOk(await supabase.from("hero_slides").delete().eq("id", banner.id))
  await removeBannerFile(banner.imagePath)
}