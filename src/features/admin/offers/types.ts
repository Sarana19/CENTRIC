import type { TranslationKey } from "../../../core/l10n"

export interface AnnouncementFormValues {
  textEn: string
  textAr: string
  startsAt: string
  endsAt: string
}

export interface BannerFormValues {
  imageUrl: string 
  imagePath?: string 
  imageFull?: Blob 
  imageSizeKb?: number
  altEn: string
  altAr: string
  link: string
  startsAt: string
  endsAt: string
}

export type AnnouncementErrors = Partial<Record<keyof AnnouncementFormValues, TranslationKey>>
export type BannerErrors = Partial<Record<keyof BannerFormValues, TranslationKey>>

export interface SaveAnnouncementInput {
  id?: string
  textEn: string
  textAr: string
  startsAt?: string
  endsAt?: string
}

export interface SaveBannerInput {
  id?: string
  imagePath?: string
  imageFull?: Blob
  altEn: string
  altAr: string
  link?: string
  startsAt?: string
  endsAt?: string
}