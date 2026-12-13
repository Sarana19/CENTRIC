import { toDateTimeLocal } from "../../../../core/utils/dateInput"
import type { Announcement } from "../../../announcements/types"
import type { Banner } from "../../../banners/types"
import type { AnnouncementFormValues, BannerFormValues } from "../types"

export const EMPTY_ANNOUNCEMENT_FORM: AnnouncementFormValues = {
  textEn: "",
  textAr: "",
  startsAt: "",
  endsAt: "",
}

export const EMPTY_BANNER_FORM: BannerFormValues = {
  imageUrl: "",
  altEn: "",
  altAr: "",
  link: "",
  startsAt: "",
  endsAt: "",
}

export const toAnnouncementForm = (item: Announcement): AnnouncementFormValues => ({
  textEn: item.textEn,
  textAr: item.textAr,
  startsAt: toDateTimeLocal(item.startsAt),
  endsAt: toDateTimeLocal(item.endsAt),
})

export const toBannerForm = (item: Banner): BannerFormValues => ({
  imageUrl: item.imageUrl,
  imagePath: item.imagePath,
  altEn: item.altEn,
  altAr: item.altAr,
  link: item.link ?? "",
  startsAt: toDateTimeLocal(item.startsAt),
  endsAt: toDateTimeLocal(item.endsAt),
})