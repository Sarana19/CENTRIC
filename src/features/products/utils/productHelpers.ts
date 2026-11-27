import type { Product } from "../types"
import { COLORS, type ColorKey } from "../constants/colors"
import type { Language } from "../../../core/l10n"

export const getColorName = (color: ColorKey, language: Language) =>
  language === "ar" ? COLORS[color].ar : COLORS[color].en
export const LOW_STOCK_THRESHOLD = 3

export const isSoldOut = (product: Product) =>
  product.variants.every((variant) => variant.stock === 0)

export const getGallery = (product: Product): string[] => [
  product.image,
  ...(product.extraImages ?? []),
]

export const getDiscountPercent = (product: Product) =>
  product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0