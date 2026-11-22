import { createContext } from "react"
import type { Language, TranslationKey } from "../../l10n"

export interface LanguageContextValue {
  language: Language
  isRTL: boolean
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: (key: TranslationKey) => string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)