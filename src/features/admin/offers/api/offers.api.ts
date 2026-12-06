import { AppError } from "../../../../core/errors/AppError"
import { fakeNetwork } from "../../../../core/utils/fakeNetwork"
import { MOCK_ANNOUNCEMENTS } from "../../../announcements/data/announcements"
import type { Announcement } from "../../../announcements/types"
import { MOCK_BANNERS } from "../../../banners/data/banners"
import type { Banner } from "../../../banners/types"
import type { SaveAnnouncementInput, SaveBannerInput } from "../types"


function upsert<T extends { id: string }>(list: T[], item: T) {
  const index = list.findIndex((entry) => entry.id === item.id)
  if (index >= 0) list[index] = item
  else list.unshift(item)
}

function remove<T extends { id: string }>(list: T[], id: string) {
  const index = list.findIndex((entry) => entry.id === id)
  if (index === -1) throw new AppError("notFound")
  list.splice(index, 1)
}

export const listAnnouncements = (): Promise<Announcement[]> => fakeNetwork([...MOCK_ANNOUNCEMENTS])

export async function saveAnnouncement(input: SaveAnnouncementInput): Promise<Announcement> {
  const item: Announcement = {
    id: input.id ?? crypto.randomUUID(),
    textEn: input.textEn,
    textAr: input.textAr,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
  }
  upsert(MOCK_ANNOUNCEMENTS, item)
  return fakeNetwork(item)
}

export async function deleteAnnouncement(id: string): Promise<void> {
  remove(MOCK_ANNOUNCEMENTS, id)
  return fakeNetwork(undefined)
}

export const listBanners = (): Promise<Banner[]> => fakeNetwork([...MOCK_BANNERS])


export async function saveBanner(input: SaveBannerInput): Promise<Banner> {
  const item: Banner = {
    id: input.id ?? crypto.randomUUID(),
    imageUrl: input.imageUrl,
    altEn: input.altEn,
    altAr: input.altAr,
    link: input.link,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
  }
  upsert(MOCK_BANNERS, item)
  return fakeNetwork(item)
}

export async function deleteBanner(id: string): Promise<void> {
  remove(MOCK_BANNERS, id)
  return fakeNetwork(undefined)
}