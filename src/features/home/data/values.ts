import { Banknote, Feather, MousePointerClick, ShieldCheck, type LucideIcon } from "lucide-react"
import type { TranslationKey } from "../../../core/l10n"

interface ValueData {
  icon: LucideIcon
  titleKey: TranslationKey
  textKey: TranslationKey
}

export const VALUES: ValueData[] = [
  { icon: ShieldCheck, titleKey: "home.values.quality.title", textKey: "home.values.quality.text" },
  { icon: Feather, titleKey: "home.values.comfort.title", textKey: "home.values.comfort.text" },
  { icon: Banknote, titleKey: "home.values.cod.title", textKey: "home.values.cod.text" },
  { icon: MousePointerClick, titleKey: "home.values.simple.title", textKey: "home.values.simple.text" },
]