import { Footprints, Layers, MoveHorizontal, Ruler, type LucideIcon } from "lucide-react"
import type { TranslationKey } from "../l10n"

export interface BrandPoint {
  readonly id: string
  readonly icon: LucideIcon
  readonly titleKey: TranslationKey
  readonly textKey: TranslationKey
  readonly onProductPage: boolean
}

export const BRAND_POINTS: readonly BrandPoint[] = [
  { id: "fabric", icon: Layers, titleKey: "brand.fabric.title", textKey: "brand.fabric.text", onProductPage: true },
  { id: "size", icon: Ruler, titleKey: "brand.size.title", textKey: "brand.size.text", onProductPage: true },
  { id: "elastic", icon: MoveHorizontal, titleKey: "brand.elastic.title", textKey: "brand.elastic.text", onProductPage: true },
  { id: "styles", icon: Footprints, titleKey: "brand.styles.title", textKey: "brand.styles.text", onProductPage: false },
]