import type { TranslationKey } from "../../../../core/l10n"
import { ROUTES } from "../../../../app/routes/routes"
import { VISIBLE_CATEGORIES } from "../../../products/constants/categories"

export const MAX_TEXT = 160
export const MAX_ALT = 120
export const MAX_ACTIVE_MESSAGES = 4


export const BANNER_LINKS: { value: string; labelKey: TranslationKey }[] = [
  { value: "", labelKey: "admin.offers.links.none" },
  { value: ROUTES.shop, labelKey: "admin.offers.links.shop" },
  ...VISIBLE_CATEGORIES.map((category) => ({
    value: `${ROUTES.shop}?category=${category.slug}`,
    labelKey: category.labelKey,
  })),
  { value: ROUTES.contact, labelKey: "nav.contact" },
]