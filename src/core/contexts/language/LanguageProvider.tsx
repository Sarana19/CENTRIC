import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import { LanguageContext } from "./LanguageContext"
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  translations,
  type Language,
  type TranslationKey,
} from "../../l10n"

function getInitialLanguage(): Language {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (saved === "en" || saved === "ar") return saved
  return DEFAULT_LANGUAGE
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dir = language === "ar" ? "rtl" : "ltr"
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  }, [language])

  const setLanguage = useCallback((lang: Language) => setLanguageState(lang), [])

  const toggleLanguage = useCallback(
    () => setLanguageState((prev) => (prev === "en" ? "ar" : "en")),
    []
  )

  const t = useCallback(
    (key: TranslationKey) => {
      const value = key
        .split(".")
        .reduce<unknown>(
          (obj, part) => (obj as Record<string, unknown> | undefined)?.[part],
          translations[language]
        )
      return typeof value === "string" ? value : key
    },
    [language]
  )

  const value = useMemo(
    () => ({ language, isRTL: language === "ar", setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}