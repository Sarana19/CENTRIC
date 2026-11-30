import type { TranslationKey } from "../../../core/l10n"


export const GOVERNORATES = [
  { key: "cairo", labelKey: "checkout.governorates.cairo" },
  { key: "giza", labelKey: "checkout.governorates.giza" },
] as const satisfies readonly { key: string; labelKey: TranslationKey }[]

export type GovernorateKey = (typeof GOVERNORATES)[number]["key"]