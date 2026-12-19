import { getImageUrl } from "../../../../core/supabase/imageUrl"
import { BASE_PACK_PIECES } from "../../../products/constants/stock"
import type { Product } from "../../../products/types"
import { getMaxPacks } from "../../../products/utils/productHelpers"
import type { PackFormRow, ProductFormValues } from "../types"

export const createPackRow = (pieces?: number): PackFormRow => ({
  key: crypto.randomUUID(),
  pieces: pieces ? String(pieces) : "",
  price: "",
  oldPrice: "",
})

export const createEmptyForm = (): ProductFormValues => ({
  nameEn: "",
  nameAr: "",
  descriptionEn: "",
  descriptionAr: "",
  category: "",
  stock: "",
  packs: [createPackRow(6)],
  images: [],
  isActive: true,
})

export const productToFormValues = (product: Product): ProductFormValues => ({
  nameEn: product.nameEn,
  nameAr: product.nameAr,
  descriptionEn: product.descriptionEn,
  descriptionAr: product.descriptionAr,
  category: product.category,
  stock: String(product.stockUnits),
  baseStock: product.stockUnits,
  packs: product.packs.map((pack) => ({
    key: crypto.randomUUID(),
    id: pack.id,
    pieces: String(pack.pieces),
    price: String(pack.price),
    oldPrice: pack.oldPrice ? String(pack.oldPrice) : "",
  })),
  images: (product.imagePaths ?? []).map((path) => ({
    key: crypto.randomUUID(),
    path,
    url: getImageUrl(path),
  })),
  isActive: product.isActive !== false,
})
export function getStockCoverage(stock: string, packs: readonly PackFormRow[]) {
  const stockUnits = Number(stock)
  if (stock.trim() === "" || !Number.isInteger(stockUnits) || stockUnits < 1) return []

  return packs
    .map((row) => Number(row.pieces))
    .filter(
      (pieces) =>
        Number.isInteger(pieces) && pieces >= BASE_PACK_PIECES && pieces % BASE_PACK_PIECES === 0
    )
    .sort((a, b) => a - b)
    .map((pieces) => ({ pieces, count: getMaxPacks(stockUnits, { pieces }) }))
}