import type { Language } from "../l10n"

const DAY_MS = 86_400_000
const locale = (language: Language) => (language === "ar" ? "ar-EG" : "en-GB")

export const formatDateTime = (iso: string, language: Language) =>
  new Intl.DateTimeFormat(locale(language), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso))

export const formatFullDateTime = (iso: string, language: Language) =>
  new Intl.DateTimeFormat(locale(language), {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso))

const formatTime = (date: Date, language: Language) =>
  new Intl.DateTimeFormat(locale(language), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date)

// 
export function formatRecentDate(
  iso: string,
  language: Language,
  labels: { today: string; yesterday: string }
) {
  const date = new Date(iso)
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const startOfDate = new Date(date)
  startOfDate.setHours(0, 0, 0, 0)

  const days = Math.round((startOfToday.getTime() - startOfDate.getTime()) / DAY_MS)

  if (days === 0) return `${labels.today}, ${formatTime(date, language)}`
  if (days === 1) return `${labels.yesterday}, ${formatTime(date, language)}`
  return formatDateTime(iso, language)
}