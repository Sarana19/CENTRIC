import { SHIPPING_FEE } from "../../../core/constants/shipping"
import { AppError } from "../../../core/errors/AppError"
import { MOCK_PRODUCTS } from "../../products/data/products"
import type { PlaceOrderRequest, PlaceOrderResult } from "../types"

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))


export async function placeOrder(request: PlaceOrderRequest): Promise<PlaceOrderResult> {
  await delay(600)

  const packs = MOCK_PRODUCTS.flatMap((product) => product.packs)
  let subtotal = 0

  for (const line of request.items) {
    const pack = packs.find((item) => item.id === line.packId)

    if (!pack || pack.stock < line.quantity) {
      throw new AppError("validation", {
        messageKey: "errors.outOfStock",
        code: "OUT_OF_STOCK",
      })
    }
    subtotal += pack.price * line.quantity
  }

  return {
    orderNumber: `CTR-${1000 + Math.floor(Math.random() * 9000)}`,
    total: subtotal + SHIPPING_FEE,
  }
}