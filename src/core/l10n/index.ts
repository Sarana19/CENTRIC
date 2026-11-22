import en from "./en.json"
import ar from "./ar.json"

export const translations = { en, ar } as const

export type Language = keyof typeof translations
export const DEFAULT_LANGUAGE: Language = "en"
export const LANGUAGE_STORAGE_KEY = "centric_lang"

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`
}[keyof T & string]

export type TranslationKey = Paths<typeof en>