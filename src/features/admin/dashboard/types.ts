export interface DashboardStats {
  readonly totalOrders: number
  readonly pendingOrders: number
  readonly revenue: number 
  readonly activeProducts: number
  readonly productsInStock: number
  readonly lowStockProducts: number
}