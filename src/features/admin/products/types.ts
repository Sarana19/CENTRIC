import type { TranslationKey } from "../../../core/l10n"
import type { CategorySlug } from "../../products/constants/categories"

export interface PackFormRow {
  key: string
  id?: string
  pieces: string
  price: string
  oldPrice: string
  stock: string
}

export interface ImageItem {
  key: string
  url: string
  sizeKb?: number
}

export interface ProductFormValues {
  nameEn: string
  nameAr: string
  descriptionEn: string
  descriptionAr: string
  category: CategorySlug | ""
  packs: PackFormRow[]
  images: ImageItem[]
  isActive: boolean
}

export interface PackErrors {
  pieces?: TranslationKey
  price?: TranslationKey
  oldPrice?: TranslationKey
  stock?: TranslationKey
}

export interface ProductFormErrors {
  nameEn?: TranslationKey
  nameAr?: TranslationKey
  descriptionEn?: TranslationKey
  descriptionAr?: TranslationKey
  category?: TranslationKey
  images?: TranslationKey
  packsGeneral?: TranslationKey
  packRows: Record<string, PackErrors>
}

export interface SaveProductInput {
  id?: string
  nameEn: string
  nameAr: string
  descriptionEn: string
  descriptionAr: string
  category: CategorySlug
  packs: { id?: string; pieces: number; price: number; oldPrice?: number; stock: number }[]
  images: string[]
  isActive: boolean
}