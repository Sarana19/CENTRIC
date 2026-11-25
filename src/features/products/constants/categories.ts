import type { TranslationKey } from "../../../core/l10n"

export interface Category {
  readonly slug: string
  readonly labelKey: TranslationKey
  readonly image: string
}

export const CATEGORIES = [
  { slug: "classic", labelKey: "categories.classic", image: "/images/categories/classic.jpg" },
  { slug: "half", labelKey: "categories.half", image: "/images/categories/half.jpg" },
  { slug: "ankle", labelKey: "categories.ankle", image: "/images/categories/ankle.jpg" },
  { slug: "secret", labelKey: "categories.secret", image: "/images/categories/secret.jpg" },
] as const satisfies readonly Category[]

export type CategorySlug = (typeof CATEGORIES)[number]["slug"]