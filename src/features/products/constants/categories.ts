import type { TranslationKey } from "../../../core/l10n"

export interface Category {
  readonly slug: string
  readonly labelKey: TranslationKey
  readonly image: string
  readonly hidden?: boolean
}

export const CATEGORIES = [
  { slug: "classic", labelKey: "categories.classic", image: "/images/categories/classic.jpg" },
  { slug: "half", labelKey: "categories.half", image: "/images/categories/half.jpg" },
  { slug: "ankle", labelKey: "categories.ankle", image: "/images/categories/ankle.jpg" },
  { slug: "secret", labelKey: "categories.secret", image: "/images/categories/secret.jpg" ,hidden: true},
  { slug: "sport", labelKey: "categories.sport", image: "/images/categories/sport.jpg" },
] as const satisfies readonly Category[]

export type CategorySlug = (typeof CATEGORIES)[number]["slug"]
export const VISIBLE_CATEGORIES: readonly Category[] = CATEGORIES.filter(
  (category: Category) => !category.hidden
)