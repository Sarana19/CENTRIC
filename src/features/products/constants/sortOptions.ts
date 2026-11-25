import type { TranslationKey } from "../../../core/l10n"

export const SORT_OPTIONS = ["newest", "priceAsc", "priceDesc"] as const
export type SortOption = (typeof SORT_OPTIONS)[number]
export const DEFAULT_SORT: SortOption = "newest"

export const SORT_LABEL_KEYS: Record<SortOption, TranslationKey> = {
  newest: "shop.sort.newest",
  priceAsc: "shop.sort.priceAsc",
  priceDesc: "shop.sort.priceDesc",
}