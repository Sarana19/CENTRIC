import type { Language } from "../l10n"

export function formatPrice(value: number, language: Language, fractionDigits = 0) {
  const amount = new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)

  return language === "ar" ? `${amount} ج.م` : `${amount} EGP`
}
export const formatMoney = (value: number, language: Language) =>
  formatPrice(value, language, Number.isInteger(value) ? 0 : 2)