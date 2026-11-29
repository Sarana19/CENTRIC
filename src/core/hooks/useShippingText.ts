import { SHIPPING_FEE } from "../constants/shipping"
import { formatPrice } from "../utils/formatPrice"
import { useLanguage } from "./useLanguage"

export function useShippingText() {
  const { t, language } = useLanguage()
  const price = formatPrice(SHIPPING_FEE, language)

  return {
    price,
    flat: t("shipping.flat").replace("{{price}}", price),
    areas: t("shipping.areas"),
    cheapest: t("shipping.cheapest"),
  }
}