import type { Language } from "../../../core/l10n"
import { BASE_PACK_PIECES } from "../constants/stock"
import type { PackOption, Product } from "../types"

export const LOW_STOCK_THRESHOLD = 3

type PackPieces = Pick<PackOption, "pieces">

const packUnits = (pack: PackPieces) => pack.pieces / BASE_PACK_PIECES
export const getMaxPacks = (stockUnits: number, pack: PackPieces) =>
  Math.max(0, Math.floor(stockUnits / packUnits(pack)))

export const isPackAvailable = (stockUnits: number, pack: PackPieces) =>
  getMaxPacks(stockUnits, pack) >= 1

export const isProductActive = (product: Product) => product.isActive !== false


export const isSoldOut = (product: Product) =>
  !product.packs.some((pack) => isPackAvailable(product.stockUnits, pack))

export const getGallery = (product: Product): string[] => [
  product.image,
  ...(product.extraImages ?? []),
]

export function getDefaultPack(product: Product): PackOption {
  const available = product.packs.filter((pack) => isPackAvailable(product.stockUnits, pack))
  const pool = available.length > 0 ? available : product.packs
  return [...pool].sort((a, b) => a.pieces - b.pieces)[0]
}

export const getDiscountPercent = (pack: PackOption) =>
  pack.oldPrice ? Math.round((1 - pack.price / pack.oldPrice) * 100) : 0

export const getPricePerPiece = (pack: PackOption) => pack.price / pack.pieces
export function getBestValuePackId(product: Product): string | null {
  const available = product.packs.filter((pack) => isPackAvailable(product.stockUnits, pack))
  if (available.length < 2) return null

  const best = available.reduce((a, b) => (getPricePerPiece(b) < getPricePerPiece(a) ? b : a))
  return getPricePerPiece(best) < getPricePerPiece(getDefaultPack(product)) ? best.id : null
}

export type StockStatus = "ok" | "low" | "soldOut"
export function getStockStatus(stockUnits: number, packs: readonly PackPieces[]): StockStatus {
  if (!packs.some((pack) => isPackAvailable(stockUnits, pack))) return "soldOut"
  return stockUnits <= LOW_STOCK_THRESHOLD ? "low" : "ok"
}

export function formatPieces(count: number, language: Language) {
  if (language === "ar") return count >= 3 && count <= 10 ? `${count} قطع` : `${count} قطعة`
  return `${count} ${count === 1 ? "piece" : "pieces"}`
}
export const getCardImage = (product: Product) => product.thumbnail ?? product.image