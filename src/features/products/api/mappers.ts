import { AppError } from "../../../core/errors/AppError"
import { getImageUrl } from "../../../core/supabase/imageUrl"
import { CATEGORIES, type CategorySlug } from "../constants/categories"
import type { PackOption, Product } from "../types"

export interface PackRow {
  id: string
  pieces: number
  price: number | string
  old_price: number | string | null
}

export interface ProductRow {
  id: string
  name_en: string
  name_ar: string
  description_en: string
  description_ar: string
  category: string
  images: string[]
  is_active: boolean
  created_at: string
  updated_at: string
  product_packs: PackRow[]
  stock_units: number
}

function toCategory(value: string): CategorySlug {
  const category = CATEGORIES.find((item) => item.slug === value)
  if (!category) throw new AppError("unknown", { code: "INVALID_CATEGORY" })
  return category.slug
}

const mapPack = (row: PackRow): PackOption => ({
  id: row.id,
  pieces: row.pieces,
  price: Number(row.price),
  oldPrice: row.old_price === null ? undefined : Number(row.old_price),
})

export function mapProduct(row: ProductRow): Product {
  const [image, ...extraImages] = row.images.map((path) => getImageUrl(path))

  return {
    id: row.id,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    image,
    thumbnail: getImageUrl(row.images[0], "thumb"),
    imagePaths: row.images,
    extraImages,
    category: toCategory(row.category),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isActive: row.is_active,
    stockUnits: row.stock_units,
    packs: [...row.product_packs].sort((a, b) => a.pieces - b.pieces).map(mapPack),
  }
}