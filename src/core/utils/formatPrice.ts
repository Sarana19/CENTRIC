import type { Language } from "../l10n"

export function formatPrice(value: number, language: Language) {
  const amount = new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
    maximumFractionDigits: 0,
  }).format(value)

  return language === "ar" ? `${amount} ج.م` : `${amount} EGP`
}