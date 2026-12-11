import type { Language } from "../../../core/l10n"
import type { PackOption, Product } from "../types"

export const LOW_STOCK_THRESHOLD = 3

export const isSoldOut = (product: Product) => product.packs.every((pack) => pack.stock === 0)

export const getGallery = (product: Product): string[] => [
  product.image,
  ...(product.extraImages ?? []),
]


export function getDefaultPack(product: Product): PackOption {
  const available = product.packs.filter((pack) => pack.stock > 0)
  const pool = available.length > 0 ? available : product.packs
  return [...pool].sort((a, b) => a.pieces - b.pieces)[0]
}

export const getDiscountPercent = (pack: PackOption) =>
  pack.oldPrice ? Math.round((1 - pack.price / pack.oldPrice) * 100) : 0

export const getPricePerPiece = (pack: PackOption) => pack.price / pack.pieces


export function getBestValuePackId(product: Product): string | null {
  const available = product.packs.filter((pack) => pack.stock > 0)
  if (available.length < 2) return null

  const best = available.reduce((a, b) => (getPricePerPiece(b) < getPricePerPiece(a) ? b : a))
  return getPricePerPiece(best) < getPricePerPiece(getDefaultPack(product)) ? best.id : null
}

export function formatPieces(count: number, language: Language) {
  if (language === "ar") return count >= 3 && count <= 10 ? `${count} قطع` : `${count} قطعة`
  return `${count} ${count === 1 ? "piece" : "pieces"}`
}
export const isProductActive = (product: Product) => product.isActive !== false

export type StockStatus = "ok" | "low" | "soldOut"


export function getStockStatus(stocks: readonly number[]): StockStatus {
  if (stocks.every((stock) => stock === 0)) return "soldOut"
  return stocks.some((stock) => stock > 0 && stock <= LOW_STOCK_THRESHOLD) ? "low" : "ok"
}
export const getCardImage = (product: Product) => product.thumbnail ?? product.image