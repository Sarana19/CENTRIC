import { AppError } from "../../../core/errors/AppError"
import { supabase } from "../../../core/supabase/client"
import { unwrap } from "../../../core/supabase/unwrap"
import { isUuid } from "../../../core/utils/uuid"
import type { CategorySlug } from "../constants/categories"
import type { Product, ProductsPage, ProductsQuery } from "../types"
import { mapProduct, type ProductRow } from "./mappers"

const PRODUCT_SELECT = "*, product_packs(*)"


export async function getProducts(query: ProductsQuery): Promise<ProductsPage> {
  const data = unwrap(
    await supabase.rpc("shop_products", {
      p_category: query.category ?? undefined,
      p_search: query.query,
      p_sort: query.sort,
      p_page: query.page,
      p_page_size: query.pageSize,
    })
  )

  const payload = data as unknown as { items: ProductRow[]; total: number }
  return { items: payload.items.map(mapProduct), total: Number(payload.total) }
}

export async function getLatestProducts(limit: number): Promise<Product[]> {
  const rows = unwrap(
    await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(limit)
  )

  return (rows as unknown as ProductRow[]).map(mapProduct)
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const rows = unwrap(await supabase.rpc("product_category_counts"))

  return (rows as unknown as { category: string; total: number }[]).reduce<Record<string, number>>(
    (acc, row) => {
      acc[row.category] = Number(row.total)
      return acc
    },
    {}
  )
}

export async function getProduct(id: string): Promise<Product> {

  if (!isUuid(id)) throw new AppError("notFound")

  const row = unwrap(
    await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("id", id)
      .eq("is_active", true)
      .maybeSingle()
  )

  return mapProduct(row as unknown as ProductRow)
}


export async function getRelatedProducts(
  productId: string,
  category: CategorySlug,
  limit: number
): Promise<Product[]> {
  const rows = unwrap(
    await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_active", true)
      .neq("id", productId)
      .order("created_at", { ascending: false })
      .limit(12)
  )

  const products = (rows as unknown as ProductRow[]).map(mapProduct)
  const same = products.filter((product) => product.category === category)
  const rest = products.filter((product) => product.category !== category)
  return [...same, ...rest].slice(0, limit)
}