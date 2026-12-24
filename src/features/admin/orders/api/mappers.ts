import { GOVERNORATES, type GovernorateKey } from "../../../../core/constants/governorates"
import { AppError } from "../../../../core/errors/AppError"
import { ORDER_STATUSES, type OrderStatus } from "../constants/orders"
import type { Order } from "../types"

export interface OrderItemRow {
  pack_id: string | null
  product_name_en: string
  product_name_ar: string
  pieces: number
  unit_price: number | string
  quantity: number
}

export interface OrderRow {
  id: string
  order_number: string
  customer_name: string
  phone: string
  governorate: string
  city: string
  address: string
  notes: string | null
  status: string
  subtotal: number | string
  shipping_fee: number | string
  total: number | string
  created_at: string
  order_items: OrderItemRow[]
  discount_code: string | null
discount_step: number | null
discount_amount: number | string
}

function toStatus(value: string): OrderStatus {
  const status = ORDER_STATUSES.find((item) => item === value)
  if (!status) throw new AppError("unknown", { code: "INVALID_STATUS" })
  return status
}

function toGovernorate(value: string): GovernorateKey {
  const governorate = GOVERNORATES.find((item) => item.key === value)
  if (!governorate) throw new AppError("unknown", { code: "INVALID_GOVERNORATE" })
  return governorate.key
}

export const mapOrder = (row: OrderRow): Order => ({
  id: row.id,
  orderNumber: row.order_number,
  customerName: row.customer_name,
  phone: row.phone,
  governorate: toGovernorate(row.governorate),
  city: row.city,
  address: row.address,
  notes: row.notes ?? undefined,
  status: toStatus(row.status),
  subtotal: Number(row.subtotal),
  shippingFee: Number(row.shipping_fee),
  total: Number(row.total),
  createdAt: row.created_at,
  items: row.order_items.map((item) => ({
    packId: item.pack_id ?? "",
    productNameEn: item.product_name_en,
    productNameAr: item.product_name_ar,
    pieces: item.pieces,
    unitPrice: Number(item.unit_price),
    quantity: item.quantity,
  })),
  discountCode: row.discount_code ?? undefined,
discountStep: row.discount_step ?? undefined,
discountAmount: Number(row.discount_amount),
})