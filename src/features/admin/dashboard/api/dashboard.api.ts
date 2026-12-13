import { supabase } from "../../../../core/supabase/client"
import { unwrap } from "../../../../core/supabase/unwrap"
import type { DashboardStats } from "../types"

export async function getDashboardStats(): Promise<DashboardStats> {
  const data = unwrap(await supabase.rpc("admin_dashboard_stats"))
  const stats = data as unknown as Record<keyof DashboardStats, number | string>

  return {
    totalOrders: Number(stats.totalOrders),
    pendingOrders: Number(stats.pendingOrders),
    revenue: Number(stats.revenue),
    activeProducts: Number(stats.activeProducts),
    productsInStock: Number(stats.productsInStock),
    lowStockProducts: Number(stats.lowStockProducts),
  }
}