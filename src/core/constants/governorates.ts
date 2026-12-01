import type { TranslationKey } from "../l10n";


export const GOVERNORATES = [
  { key: "cairo", labelKey: "checkout.governorates.cairo" },
  { key: "giza", labelKey: "checkout.governorates.giza" },
] as const satisfies readonly { key: string; labelKey: TranslationKey }[]

export type GovernorateKey = (typeof GOVERNORATES)[number]["key"]
export const GOVERNORATE_LABEL_KEYS = Object.fromEntries(
  GOVERNORATES.map((item) => [item.key, item.labelKey])
) as Record<GovernorateKey, TranslationKey>