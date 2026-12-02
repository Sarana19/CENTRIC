import { fakeNetwork } from "../../../../core/utils/fakeNetwork"
import { MOCK_PRODUCTS } from "../../../products/data/products"
import {
  LOW_STOCK_THRESHOLD,
  isProductActive,
  isSoldOut,
} from "../../../products/utils/productHelpers"
import { ordersStore } from "../../orders/data/orders"
import type { DashboardStats } from "../types"

export function getDashboardStats(): Promise<DashboardStats> {
  const activeProducts = MOCK_PRODUCTS.filter(isProductActive)

  return fakeNetwork({
    totalOrders: ordersStore.length,
    pendingOrders: ordersStore.filter((order) => order.status === "pending").length,

    revenue: ordersStore
      .filter((order) => order.status === "delivered")
      .reduce((sum, order) => sum + order.total, 0),
    activeProducts: activeProducts.length,
    productsInStock: activeProducts.filter((product) => !isSoldOut(product)).length,
    lowStockProducts: activeProducts.filter((product) =>
      product.packs.some((pack) => pack.stock > 0 && pack.stock <= LOW_STOCK_THRESHOLD)
    ).length,
  })
}