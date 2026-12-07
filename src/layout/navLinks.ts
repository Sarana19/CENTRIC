import { ROUTES } from "../app/routes/routes"
import type { TranslationKey } from "../core/l10n"

interface NavLinkItem {
  to: string
  label: TranslationKey
}

export const NAV_LINKS: NavLinkItem[] = [
  { to: ROUTES.home, label: "nav.home" },
  { to: ROUTES.shop, label: "nav.shop" },
  { to: ROUTES.contact, label: "nav.contact" },
]