import type { GovernorateKey } from "../../../core/constants/governorates"
import type { OrderStatus } from "./constants/orders"

export interface OrderItem {
  readonly packId: string
  readonly productNameEn: string
  readonly productNameAr: string
  readonly pieces: number
  readonly unitPrice: number
  readonly quantity: number
}

export interface Order {
  readonly id: string
  readonly orderNumber: string
  readonly customerName: string
  readonly phone: string // +20XXXXXXXXXX
  readonly governorate: GovernorateKey
  readonly city: string
  readonly address: string
  readonly notes?: string
  readonly status: OrderStatus
  readonly items: readonly OrderItem[]
  readonly subtotal: number
  readonly shippingFee: number
  readonly total: number
  readonly createdAt: string
  readonly discountCode?: string
readonly discountStep?: number
readonly discountAmount: number
}

export interface OrdersQuery {
  readonly status: OrderStatus | "all"
  readonly governorate: GovernorateKey | "all"
  readonly search: string
  readonly page: number
  readonly pageSize: number
}

export interface OrdersPage {
  readonly items: Order[]
  readonly total: number
}

export type OrderStatusCounts = Record<OrderStatus | "all", number>

export interface CustomerHistory {
  readonly previous: number
  readonly delivered: number
  readonly cancelled: number
}