import { BRAND_POINTS } from "../constants/brandPoints"
import { SIZE_RANGE } from "../constants/sizing"
import { useLanguage } from "./useLanguage"

export function useBrandPoints() {
  const { t } = useLanguage()

  const fill = (text: string) =>
    text.replace("{{from}}", String(SIZE_RANGE.from)).replace("{{to}}", String(SIZE_RANGE.to))

  return BRAND_POINTS.map((point) => ({
    id: point.id,
    icon: point.icon,
    onProductPage: point.onProductPage,
    title: t(point.titleKey),
    text: fill(t(point.textKey)),
  }))
}