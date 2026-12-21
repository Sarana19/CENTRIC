import { SHIPPING_FEE } from "../../../core/constants/shipping"
import { roundMoney } from "../../../core/utils/money"
import { calcDiscount, getCurrentStep } from "../utils/discountMath"
import { useDiscount } from "./useDiscount"

export function useOrderTotals(subtotal: number) {
  const { ladder } = useDiscount()
  const step = getCurrentStep(ladder)
  const discount = step ? calcDiscount(step.kind, step.value, subtotal) : 0

  return {
    subtotal,
    discount,
    shipping: SHIPPING_FEE,
    total: roundMoney(subtotal - discount + SHIPPING_FEE),
    discountCode: step && ladder ? ladder.code : null,
    discountStep: step ? step.step : null,
  }
}