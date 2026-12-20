import { SHIPPING_FEE, SHIPPING_REGULAR_FEE } from "../constants/shipping"
import { formatPrice } from "../utils/formatPrice"
import { useLanguage } from "./useLanguage"

export function useShippingText() {
  const { t, language } = useLanguage()
  const price = formatPrice(SHIPPING_FEE, language)

  return {
    price,
    regularPrice: formatPrice(SHIPPING_REGULAR_FEE, language),
    flat: t("shipping.flat").replace("{{price}}", price),
    areas: t("shipping.areas"),
    offer: t("shipping.offer").replace("{{price}}", price),
  }
}