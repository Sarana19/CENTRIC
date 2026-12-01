import { AppError } from "../../../../core/errors/AppError"
import { toWesternDigits } from "../../../../core/utils/digits"
import { fakeNetwork } from "../../../../core/utils/fakeNetwork"
import { ORDER_STATUSES, type OrderStatus } from "../constants/orders"
import { ordersStore } from "../data/orders"
import type {
  CustomerHistory,
  Order,
  OrderStatusCounts,
  OrdersPage,
  OrdersQuery,
} from "../types"

export function getOrders(query: OrdersQuery): Promise<OrdersPage> {
  const search = query.search.trim().toLowerCase()
  const digits = toWesternDigits(search).replace(/\D/g, "")

  const filtered = ordersStore.filter((order) => {
    if (query.status !== "all" && order.status !== query.status) return false
    if (query.governorate !== "all" && order.governorate !== query.governorate) return false
    if (!search) return true

    const byNumber = order.orderNumber.toLowerCase().includes(search)
    const byPhone = digits.length >= 3 && order.phone.replace(/\D/g, "").includes(digits)
    return byNumber || byPhone
  })

  const start = (query.page - 1) * query.pageSize
  return fakeNetwork({
    items: filtered.slice(start, start + query.pageSize),
    total: filtered.length,
  })
}

export function getOrderStatusCounts(): Promise<OrderStatusCounts> {
  const counts = { all: ordersStore.length } as OrderStatusCounts
  for (const status of ORDER_STATUSES) {
    counts[status] = ordersStore.filter((order) => order.status === status).length
  }
  return fakeNetwork(counts)
}

export async function getOrder(orderNumber: string): Promise<Order> {
  const order = ordersStore.find((item) => item.orderNumber === orderNumber)
  if (!order) throw new AppError("notFound")
  return fakeNetwork(order)
}


export function getCustomerHistory(phone: string, orderNumber: string): Promise<CustomerHistory> {
  const others = ordersStore.filter(
    (order) => order.phone === phone && order.orderNumber !== orderNumber
  )
  return fakeNetwork({
    previous: others.length,
    delivered: others.filter((order) => order.status === "delivered").length,
    cancelled: others.filter((order) => order.status === "cancelled").length,
  })
}

export async function updateOrderStatus(orderNumber: string, status: OrderStatus): Promise<Order> {
  const index = ordersStore.findIndex((item) => item.orderNumber === orderNumber)
  if (index === -1) throw new AppError("notFound")

  const updated = { ...ordersStore[index], status }
  ordersStore[index] = updated
  return fakeNetwork(updated)
}