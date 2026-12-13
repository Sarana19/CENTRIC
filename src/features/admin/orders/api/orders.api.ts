import { AppError } from "../../../../core/errors/AppError"
import { supabase } from "../../../../core/supabase/client"
import { assertOk, unwrap } from "../../../../core/supabase/unwrap"
import { toWesternDigits } from "../../../../core/utils/digits"
import { ORDER_STATUSES, type OrderStatus } from "../constants/orders"
import type {
  CustomerHistory,
  Order,
  OrderStatusCounts,
  OrdersPage,
  OrdersQuery,
} from "../types"
import { mapOrder, type OrderRow } from "./mappers"

const ORDER_SELECT = "*, order_items(*)"

export async function getOrders(query: OrdersQuery): Promise<OrdersPage> {
  let request = supabase.from("orders").select(ORDER_SELECT, { count: "exact" })

  if (query.status !== "all") request = request.eq("status", query.status)
  if (query.governorate !== "all") request = request.eq("governorate", query.governorate)


  const text = query.search.trim().replace(/[,()%_*\\]/g, "")
  if (text) {
    const filters = [`order_number.ilike.*${text}*`]
    const digits = toWesternDigits(text).replace(/\D/g, "")
    if (digits.length >= 3) filters.push(`phone.ilike.*${digits}*`)
    request = request.or(filters.join(","))
  }

  const from = (query.page - 1) * query.pageSize
  const res = await request
    .order("created_at", { ascending: false })
    .range(from, from + query.pageSize - 1)
  assertOk(res)

  const rows = (res.data ?? []) as unknown as OrderRow[]
  return { items: rows.map(mapOrder), total: res.count ?? 0 }
}

export async function getOrderStatusCounts(): Promise<OrderStatusCounts> {
  const rows = unwrap(await supabase.rpc("admin_order_status_counts"))

  const counts = { all: 0 } as OrderStatusCounts
  for (const status of ORDER_STATUSES) counts[status] = 0

  for (const row of rows as unknown as { status: OrderStatus; total: number }[]) {
    counts[row.status] = Number(row.total)
    counts.all += Number(row.total)
  }
  return counts
}

export async function getOrder(orderNumber: string): Promise<Order> {
  const row = unwrap(
    await supabase.from("orders").select(ORDER_SELECT).eq("order_number", orderNumber).maybeSingle()
  )
  return mapOrder(row as unknown as OrderRow)
}


export async function getCustomerHistory(
  phone: string,
  orderNumber: string
): Promise<CustomerHistory> {
  const rows = unwrap(
    await supabase
      .from("orders")
      .select("status")
      .eq("phone", phone)
      .neq("order_number", orderNumber)
      .limit(200)
  )

  const statuses = (rows as unknown as { status: string }[]).map((row) => row.status)
  return {
    previous: statuses.length,
    delivered: statuses.filter((status) => status === "delivered").length,
    cancelled: statuses.filter((status) => status === "cancelled").length,
  }
}


export async function updateOrderStatus(orderNumber: string, status: OrderStatus): Promise<void> {
  if (!orderNumber) throw new AppError("notFound")
  assertOk(
    await supabase.rpc("update_order_status", { p_order_number: orderNumber, p_status: status })
  )
}